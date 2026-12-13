const { ObjectId } = require('mongodb');
const { getDB } = require('../db');

const COLLECTION = 'users';

function toObjectId(id) {
  if (!ObjectId.isValid(id)) {
    return null;
  }
  return new ObjectId(id);
}

class User {
  static collection(db) {
    return (db || getDB()).collection(COLLECTION);
  }

  static validateModel(data, isUpdate = false) {
    if (!isUpdate) {
      if (!data.name || typeof data.name !== 'string') {
        throw Object.assign(new Error('Invalid name'), { status: 400 });
      }
      if (!data.email || typeof data.email !== 'string') {
        throw Object.assign(new Error('Invalid email'), { status: 400 });
      }
    }
  }

  static async findAll(options = {}, db = null) {
    const {
      page = 1,
      limit = 10,
      group_name,
      course,
      age_min,
      age_max,
      sort = '-created_at',
    } = options;

    const filter = { deleted_at: null };
    if (group_name) filter.group_name = String(group_name);
    if (course !== undefined) filter.course = Number(course);
    if (age_min !== undefined || age_max !== undefined) {
      filter.age = {};
      if (age_min !== undefined) filter.age.$gte = Number(age_min);
      if (age_max !== undefined) filter.age.$lte = Number(age_max);
    }

    const sortField = sort.startsWith('-') ? sort.slice(1) : sort;
    const sortDir = sort.startsWith('-') ? -1 : 1;
    const sortObj = { [sortField]: sortDir };

    const skip = (Number(page) - 1) * Number(limit);
    const col = this.collection(db);

    const [items, total] = await Promise.all([
      col
        .find(filter, { projection: { password: 0 } })
        .sort(sortObj)
        .skip(skip)
        .limit(Number(limit))
        .toArray(),
      col.countDocuments(filter),
    ]);

    return {
      data: items,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit)) || 1,
      },
    };
  }

  static async findById(id, db = null) {
    const oid = toObjectId(id);
    if (!oid) return null;
    return this.collection(db).findOne(
      { _id: oid, deleted_at: null },
      { projection: { password: 0 } }
    );
  }

  static async findByEmail(email, db = null, includePassword = false) {
    const projection = includePassword ? {} : { password: 0 };
    return this.collection(db).findOne(
      { email: String(email), deleted_at: null },
      { projection }
    );
  }

  static async create(data, db = null) {
    this.validateModel(data, false);
    const now = new Date();
    const doc = {
      name: data.name,
      email: data.email,
      group_name: data.group_name || 'ББМО-01-23',
      age: data.age !== undefined ? Number(data.age) : undefined,
      course: data.course !== undefined ? Number(data.course) : undefined,
      role: data.role || 'user',
      password: data.password || undefined,
      avatar: data.avatar || null,
      deleted_at: null,
      created_at: now,
      updated_at: now,
    };

    Object.keys(doc).forEach((k) => doc[k] === undefined && delete doc[k]);

    const res = await this.collection(db).insertOne(doc);
    const created = { ...doc, _id: res.insertedId };
    delete created.password;
    return created;
  }

  static async update(id, data, db = null) {
    const oid = toObjectId(id);
    if (!oid) return null;
    this.validateModel(data, true);

    const updateFields = { ...data, updated_at: new Date() };
    delete updateFields._id;

    const res = await this.collection(db).findOneAndUpdate(
      { _id: oid, deleted_at: null },
      { $set: updateFields },
      { returnDocument: 'after', projection: { password: 0 } }
    );
    return res;
  }

  static async delete(id, db = null) {
    const oid = toObjectId(id);
    if (!oid) return null;
    const res = await this.collection(db).findOneAndUpdate(
      { _id: oid, deleted_at: null },
      { $set: { deleted_at: new Date(), updated_at: new Date() } },
      { returnDocument: 'after', projection: { password: 0 } }
    );
    return res;
  }

  static async search(q, db = null) {
    const col = this.collection(db);
    const results = await col
      .find(
        { $text: { $search: String(q) }, deleted_at: null },
        { projection: { password: 0, score: { $meta: 'textScore' } } }
      )
      .sort({ score: { $meta: 'textScore' } })
      .toArray();

    return {
      found: results.length,
      data: results,
    };
  }

  static async getStats(db = null) {
    const col = this.collection(db);
    const [agg] = await col
      .aggregate([
        { $match: { deleted_at: null } },
        {
          $facet: {
            overview: [
              {
                $group: {
                  _id: null,
                  total: { $sum: 1 },
                  averageAge: { $avg: '$age' },
                },
              },
            ],
            byGroup: [
              { $group: { _id: '$group_name', count: { $sum: 1 } } },
            ],
            byCourse: [
              { $match: { course: { $exists: true, $ne: null } } },
              { $group: { _id: '$course', count: { $sum: 1 } } },
            ],
          },
        },
      ])
      .toArray();

    const overview = agg?.overview?.[0] || { total: 0, averageAge: 0 };
    const byGroup = {};
    for (const g of agg?.byGroup || []) {
      if (g._id) byGroup[g._id] = g.count;
    }
    const byCourse = {};
    for (const c of agg?.byCourse || []) {
      if (c._id !== null && c._id !== undefined) byCourse[String(c._id)] = c.count;
    }

    return {
      total: overview.total || 0,
      averageAge: overview.averageAge ? Number(overview.averageAge.toFixed(1)) : 0,
      byGroup,
      byCourse,
    };
  }

  static async importMany(users, db = null) {
    const col = this.collection(db);
    const now = new Date();
    const docs = users.map((u) => ({
      ...u,
      role: u.role || 'user',
      deleted_at: null,
      created_at: now,
      updated_at: now,
    }));
    const res = await col.insertMany(docs, { ordered: false });
    return { insertedCount: res.insertedCount };
  }
}

module.exports = User;

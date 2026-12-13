const { getDB } = require('../db');
const { ObjectId } = require('mongodb');

class User {
    static getCollection() {
        return getDB().collection('users');
    }

    static async findAll() {
        return await this.getCollection().find({}).toArray();
    }

    static async findById(id) {
        return await this.getCollection().findOne({ _id: new ObjectId(id) });
    }

    static async findByEmail(email) {
        return await this.getCollection().findOne({ email });
    }

    static async create(data) {
        const result = await this.getCollection().insertOne(data);
        return { _id: result.insertedId, ...data };
    }

    static async update(id, data) {
        const result = await this.getCollection().findOneAndUpdate(
            { _id: new ObjectId(id) },
            { $set: data },
            { returnDocument: 'after' }
        );
        return result.value;
    }

    static async delete(id) {
        const result = await this.getCollection().deleteOne({ _id: new ObjectId(id) });
        return result.deletedCount > 0;
    }
}

module.exports = User;
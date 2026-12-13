const bcrypt = require('bcryptjs');
const User = require('../models/user');
const logger = require('../utils/logger');
const { broadcast } = require('../utils/ws');

const SALT_ROUNDS = 10;

class UserService {
  static async listUsers(options, db) {
    logger.info('[SERVICE] Получение списка пользователей', { options });
    return User.findAll(options, db);
  }

  static async getUserById(id, db) {
    const user = await User.findById(id, db);
    if (!user) {
      const err = new Error('User not found');
      err.status = 404;
      throw err;
    }
    return user;
  }

  static async createUser(data, db) {
    logger.info(`[SERVICE] Проверка уникальности email: ${data.email}`);
    const existing = await User.findByEmail(data.email, db);
    if (existing) {
      logger.warn(`[SERVICE] Email уже существует: ${data.email}`);
      const err = new Error('Email already exists');
      err.status = 409;
      throw err;
    }

    const payload = { ...data };
    if (payload.password) {
      payload.password = await bcrypt.hash(payload.password, SALT_ROUNDS);
    }

    logger.info(`[SERVICE] Создание пользователя: ${data.email}`);
    const created = await User.create(payload, db);

    // Имитация отправки email-уведомления
    logger.info(`[SERVICE] Email отправлен: ${data.email}`);
    broadcast('user:created', { _id: created._id, name: created.name, email: created.email });

    return created;
  }

  static async updateUser(id, data, db) {
    if (data.email) {
      const existing = await User.findByEmail(data.email, db);
      if (existing && String(existing._id) !== String(id)) {
        const err = new Error('Email already exists');
        err.status = 409;
        throw err;
      }
    }

    const payload = { ...data };
    if (payload.password) {
      payload.password = await bcrypt.hash(payload.password, SALT_ROUNDS);
    }

    const updated = await User.update(id, payload, db);
    if (!updated) {
      const err = new Error('User not found');
      err.status = 404;
      throw err;
    }

    broadcast('user:updated', { _id: updated._id, name: updated.name });
    return updated;
  }

  static async deleteUser(id, db) {
    const deleted = await User.delete(id, db);
    if (!deleted) {
      const err = new Error('User not found');
      err.status = 404;
      throw err;
    }
    broadcast('user:deleted', { _id: id });
    return deleted;
  }

  static async searchUsers(q, db) {
    return User.search(q, db);
  }

  static async getStats(db) {
    return User.getStats(db);
  }

  static async exportUsers(format = 'csv', db) {
    const { data } = await User.findAll({ page: 1, limit: 1000 }, db);
    if (format === 'json') {
      return JSON.stringify(data, null, 2);
    }
    const header = '_id,name,email,group_name,age,course,role\n';
    const rows = data
      .map((u) =>
        [u._id, u.name, u.email, u.group_name || '', u.age || '', u.course || '', u.role || 'user']
          .map((v) => `"${String(v).replace(/"/g, '""')}"`)
          .join(',')
      )
      .join('\n');
    return header + rows;
  }

  static async importUsers(users, db) {
    return User.importMany(users, db);
  }
}

module.exports = UserService;

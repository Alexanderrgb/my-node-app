const UserService = require('../services/userService');

class UserController {
  /**
   * @swagger
   * /api/users:
   *   get:
   *     summary: Получить список пользователей с пагинацией, фильтрацией и сортировкой
   *     tags: [Users]
   *     parameters:
   *       - in: query
   *         name: page
   *         schema: { type: integer, default: 1 }
   *       - in: query
   *         name: limit
   *         schema: { type: integer, default: 10 }
   *       - in: query
   *         name: group_name
   *         schema: { type: string }
   *       - in: query
   *         name: course
   *         schema: { type: integer }
   *       - in: query
   *         name: sort
   *         schema: { type: string, enum: [name, -name, age, -age, created_at, -created_at] }
   *     responses:
   *       200:
   *         description: Список пользователей
   */
  static async list(ctx) {
    const query = ctx.validatedQuery || ctx.query;
    if (query.search) {
      ctx.body = await UserService.searchUsers(query.search, ctx.db);
      return;
    }
    ctx.body = await UserService.listUsers(query, ctx.db);
  }

  /**
   * @swagger
   * /api/users/search:
   *   get:
   *     summary: Текстовый поиск пользователей
   *     tags: [Users]
   *     parameters:
   *       - in: query
   *         name: q
   *         required: true
   *         schema: { type: string }
   *     responses:
   *       200:
   *         description: Результаты поиска
   */
  static async search(ctx) {
    const q = ctx.query.q || '';
    if (!q.trim()) {
      ctx.status = 400;
      ctx.body = { error: 'Query parameter q is required', status: 400 };
      return;
    }
    ctx.body = await UserService.searchUsers(q, ctx.db);
  }

  /**
   * @swagger
   * /api/users/stats:
   *   get:
   *     summary: Статистика пользователей (агрегация MongoDB)
   *     tags: [Users]
   *     responses:
   *       200:
   *         description: Статистика
   */
  static async stats(ctx) {
    ctx.body = await UserService.getStats(ctx.db);
  }

  /**
   * @swagger
   * /api/users/export:
   *   get:
   *     summary: Экспорт пользователей в CSV или JSON
   *     tags: [Users]
   *     parameters:
   *       - in: query
   *         name: format
   *         schema: { type: string, enum: [csv, json], default: csv }
   *     responses:
   *       200:
   *         description: Файл экспорта
   */
  static async exportUsers(ctx) {
    const format = ctx.query.format === 'json' ? 'json' : 'csv';
    const content = await UserService.exportUsers(format, ctx.db);
    if (format === 'json') {
      ctx.type = 'application/json';
    } else {
      ctx.type = 'text/csv; charset=utf-8';
      ctx.set('Content-Disposition', 'attachment; filename="users.csv"');
    }
    ctx.body = content;
  }

  static async importUsers(ctx) {
    const users = Array.isArray(ctx.request.body) ? ctx.request.body : ctx.request.body?.users;
    if (!Array.isArray(users) || users.length === 0) {
      ctx.status = 400;
      ctx.body = { error: 'Array of users is required', status: 400 };
      return;
    }
    const result = await UserService.importUsers(users, ctx.db);
    ctx.status = 201;
    ctx.body = { data: result };
  }

  /**
   * @swagger
   * /api/users/{id}:
   *   get:
   *     summary: Получить пользователя по ID
   *     tags: [Users]
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema: { type: string }
   *     responses:
   *       200:
   *         description: Пользователь найден
   *       404:
   *         description: Пользователь не найден
   */
  static async getOne(ctx) {
    const user = await UserService.getUserById(ctx.params.id, ctx.db);
    ctx.body = { data: user };
  }

  /**
   * @swagger
   * /api/users:
   *   post:
   *     summary: Создать нового пользователя
   *     tags: [Users]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       201:
   *         description: Пользователь создан
   *       400:
   *         description: Ошибка валидации
   *       409:
   *         description: Email уже существует
   */
  static async create(ctx) {
    const created = await UserService.createUser(ctx.request.body, ctx.db);
    ctx.status = 201;
    ctx.body = { data: created };
  }

  /**
   * @swagger
   * /api/users/{id}:
   *   put:
   *     summary: Обновить пользователя
   *     tags: [Users]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema: { type: string }
   *     responses:
   *       200:
   *         description: Пользователь обновлён
   *       404:
   *         description: Пользователь не найден
   */
  static async update(ctx) {
    const updated = await UserService.updateUser(ctx.params.id, ctx.request.body, ctx.db);
    ctx.body = { data: updated };
  }

  /**
   * @swagger
   * /api/users/{id}:
   *   delete:
   *     summary: Удалить пользователя (soft delete, только admin или владелец)
   *     tags: [Users]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema: { type: string }
   *     responses:
   *       200:
   *         description: Пользователь удалён
   *       403:
   *         description: Недостаточно прав
   *       404:
   *         description: Пользователь не найден
   */
  static async remove(ctx) {
    if (ctx.user && ctx.user.role !== 'admin' && ctx.user.userId !== ctx.params.id) {
      ctx.status = 403;
      ctx.body = { error: 'Forbidden: admin or owner required', status: 403 };
      return;
    }
    const deleted = await UserService.deleteUser(ctx.params.id, ctx.db);
    ctx.body = { data: deleted };
  }

  static async uploadAvatar(ctx) {
    if (!ctx.file) {
      ctx.status = 400;
      ctx.body = { error: 'Avatar file is required', status: 400 };
      return;
    }
    const updated = await UserService.updateUser(
      ctx.params.id,
      { avatar: `/uploads/${ctx.file.filename}` },
      ctx.db
    );
    ctx.body = { data: updated };
  }
}

module.exports = UserController;

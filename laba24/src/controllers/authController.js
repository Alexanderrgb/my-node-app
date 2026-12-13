const { AuthService } = require('../services/authService');

class AuthController {
  /**
   * @swagger
   * /api/auth/register:
   *   post:
   *     summary: Регистрация пользователя
   *     tags: [Auth]
   *     responses:
   *       201:
   *         description: Успешная регистрация и выдача JWT
   *       409:
   *         description: Email уже существует
   */
  static async register(ctx) {
    const result = await AuthService.register(ctx.request.body, ctx.db);
    ctx.status = 201;
    ctx.body = result;
  }

  /**
   * @swagger
   * /api/auth/login:
   *   post:
   *     summary: Вход и получение JWT
   *     tags: [Auth]
   *     responses:
   *       200:
   *         description: Успешный вход
   *       401:
   *         description: Неверные учетные данные
   */
  static async login(ctx) {
    const { email, password } = ctx.request.body;
    ctx.body = await AuthService.login(email, password, ctx.db);
  }

  /**
   * @swagger
   * /api/auth/refresh:
   *   post:
   *     summary: Обновление access token по refresh token
   *     tags: [Auth]
   *     responses:
   *       200:
   *         description: Новая пара токенов
   *       401:
   *         description: Неверный или истёкший refresh token
   */
  static async refresh(ctx) {
    const { refreshToken } = ctx.request.body || {};
    ctx.body = await AuthService.refresh(refreshToken);
  }

  /**
   * @swagger
   * /api/auth/logout:
   *   post:
   *     summary: Выход из системы
   *     tags: [Auth]
   *     responses:
   *       200:
   *         description: Успешный выход
   */
  static async logout(ctx) {
    const { refreshToken } = ctx.request.body || {};
    ctx.body = await AuthService.logout(refreshToken);
  }
}

module.exports = AuthController;

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/user');
const logger = require('../utils/logger');

const ACCESS_SECRET = process.env.JWT_SECRET || 'dev-access-secret-key';
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret-key';
const SALT_ROUNDS = 10;

// In-memory refresh token store for logout/revocation
const refreshTokens = new Set();

function generateTokens(user) {
  const payload = {
    userId: String(user._id),
    email: user.email,
    role: user.role || 'user',
  };

  const accessToken = jwt.sign(payload, ACCESS_SECRET, {
    algorithm: 'HS256',
    expiresIn: '15m',
  });

  const refreshToken = jwt.sign(payload, REFRESH_SECRET, {
    algorithm: 'HS256',
    expiresIn: '7d',
  });

  refreshTokens.add(refreshToken);

  return { accessToken, refreshToken, expiresIn: 900 };
}

class AuthService {
  static async register(data, db) {
    const existing = await User.findByEmail(data.email, db);
    if (existing) {
      const err = new Error('Email already exists');
      err.status = 409;
      throw err;
    }

    const hashedPassword = await bcrypt.hash(data.password, SALT_ROUNDS);
    const created = await User.create(
      {
        ...data,
        password: hashedPassword,
        role: data.role || 'user',
      },
      db
    );

    logger.info('[AUTH] Пользователь зарегистрирован', { email: data.email });
    const tokens = generateTokens(created);

    return {
      data: { userId: created._id, email: created.email, role: created.role },
      ...tokens,
    };
  }

  static async login(email, password, db) {
    logger.info('[AUTH] Попытка входа', { email });
    const user = await User.findByEmail(email, db, true);
    if (!user || !user.password) {
      logger.warn('[AUTH] Неудачный вход: пользователь не найден', { email });
      const err = new Error('Invalid credentials');
      err.status = 401;
      throw err;
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      logger.warn('[AUTH] Неудачный вход: неверный пароль', { email });
      const err = new Error('Invalid credentials');
      err.status = 401;
      throw err;
    }

    logger.info('[AUTH] Успешный вход', { email });
    return generateTokens(user);
  }

  static async refresh(token) {
    if (!token || !refreshTokens.has(token)) {
      const err = new Error('Invalid refresh token');
      err.status = 401;
      throw err;
    }

    try {
      const decoded = jwt.verify(token, REFRESH_SECRET);
      refreshTokens.delete(token);
      return generateTokens({
        _id: decoded.userId,
        email: decoded.email,
        role: decoded.role,
      });
    } catch {
      const err = new Error('Refresh token expired or invalid');
      err.status = 401;
      throw err;
    }
  }

  static async logout(token) {
    if (token) {
      refreshTokens.delete(token);
    }
    return { message: 'Logged out successfully' };
  }
}

module.exports = { AuthService, ACCESS_SECRET };

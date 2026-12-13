const Joi = require('joi');
const User = require('../models/user');

// Схема валидации Joi
const userSchema = Joi.object({
    name: Joi.string().min(2).max(100).required(),
    email: Joi.string().email().required(),
    group_name: Joi.string().pattern(/^\d{3}$/).required(), // Группа 477
    age: Joi.number().integer().min(16).max(100).required()
});

exports.getAll = async (ctx) => {
    const users = await User.findAll();
    ctx.body = { data: users };
};

exports.getOne = async (ctx) => {
    const user = await User.findById(ctx.params.id);
    if (!user) {
        ctx.status = 404;
        throw new Error('User not found');
    }
    ctx.body = { data: user };
};

exports.create = async (ctx) => {
    // Валидация
    const { error, value } = userSchema.validate(ctx.request.body);
    if (error) {
        ctx.status = 400;
        throw new Error('Validation failed');
    }

    // Проверка на уникальность email
    const existing = await User.findByEmail(value.email);
    if (existing) {
        ctx.status = 409;
        throw new Error('Email already exists');
    }

    const newUser = await User.create(value);
    ctx.status = 201;
    ctx.body = { data: newUser };
};

exports.update = async (ctx) => {
    const { error, value } = userSchema.validate(ctx.request.body);
    if (error) {
        ctx.status = 400;
        throw new Error('Validation failed');
    }

    const updated = await User.update(ctx.params.id, value);
    if (!updated) {
        ctx.status = 404;
        throw new Error('User not found');
    }
    ctx.body = { data: updated };
};

exports.delete = async (ctx) => {
    const deleted = await User.delete(ctx.params.id);
    if (!deleted) {
        ctx.status = 404;
        throw new Error('User not found');
    }
    ctx.status = 204; // No Content
};
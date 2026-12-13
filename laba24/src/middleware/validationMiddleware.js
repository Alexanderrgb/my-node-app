const Joi = require('joi');

const groupPattern = /^ББМО-\d{2}-\d{2}$/;

const createUserSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().required(),
  group_name: Joi.string().pattern(groupPattern).required(),
  age: Joi.number().integer().min(16).max(100).optional(),
  course: Joi.number().integer().min(1).max(4).optional(),
  password: Joi.string().min(6).optional(),
  role: Joi.string().valid('user', 'admin', 'moderator').optional(),
});

const updateUserSchema = Joi.object({
  name: Joi.string().min(2).max(100).optional(),
  email: Joi.string().email().optional(),
  group_name: Joi.string().pattern(groupPattern).optional(),
  age: Joi.number().integer().min(16).max(100).optional(),
  course: Joi.number().integer().min(1).max(4).optional(),
  password: Joi.string().min(6).optional(),
}).min(1);

const queryUsersSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  group_name: Joi.string().pattern(groupPattern).optional(),
  course: Joi.number().integer().min(1).max(4).optional(),
  age_min: Joi.number().integer().min(16).max(100).optional(),
  age_max: Joi.number().integer().min(16).max(100).optional(),
  sort: Joi.string()
    .valid('name', '-name', 'age', '-age', 'created_at', '-created_at')
    .default('-created_at'),
  search: Joi.string().min(1).max(100).optional(),
});

const registerSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  group_name: Joi.string().pattern(groupPattern).optional(),
  age: Joi.number().integer().min(16).max(100).optional(),
  course: Joi.number().integer().min(1).max(4).optional(),
  role: Joi.string().valid('user', 'admin', 'moderator').optional(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

function validate(schema, source = 'body') {
  return async (ctx, next) => {
    const data = source === 'query' ? ctx.query : ctx.request.body;
    const { error, value } = schema.validate(data, { abortEarly: false, stripUnknown: true });
    if (error) {
      ctx.status = 400;
      ctx.body = {
        error: 'Validation failed',
        details: error.details.map((d) => ({
          field: d.path.join('.'),
          message: d.message,
        })),
      };
      return;
    }
    if (source === 'query') {
      ctx.validatedQuery = value;
    } else {
      ctx.request.body = value;
    }
    await next();
  };
}

module.exports = {
  validate,
  createUserSchema,
  updateUserSchema,
  queryUsersSchema,
  registerSchema,
  loginSchema,
};

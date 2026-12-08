const { error } = require('../utils/response');

/**
 * validate(schema) – Joi validation factory.
 * Pass a Joi schema; validation runs against req.body by default.
 * Pass { params: schema } or { query: schema } for other targets.
 */
const validate = (schema, target = 'body') => (req, res, next) => {
  const { error: joiError, value } = schema.validate(req[target], {
    abortEarly: false,
    stripUnknown: true,
  });
  if (joiError) {
    const errors = joiError.details.map((d) => ({
      field: d.path.join('.'),
      message: d.message.replace(/['"]/g, ''),
    }));
    return error(res, 'Validation failed', 422, errors, 'VALIDATION_ERROR');
  }
  req[target] = value;
  next();
};

module.exports = { validate };

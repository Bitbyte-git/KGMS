const express = require('express');
const router = express.Router();
const authController = require('./auth.controller');
const { validate } = require('../../middlewares/validate.middleware');
const { verifyAccessToken } = require('../../middlewares/auth.middleware');
const { authLimiter } = require('../../middlewares/rateLimiter');
const { loginSchema, changePasswordSchema } = require('./auth.validation');

// Public routes
router.post('/login', authLimiter, validate(loginSchema), authController.login);
router.post('/refresh', authController.refresh);
router.post('/logout', authController.logout);
router.post('/forgot-password', authLimiter, authController.forgotPassword);

// Protected routes
router.get('/me', verifyAccessToken, authController.me);
router.post(
  '/change-password',
  verifyAccessToken,
  validate(changePasswordSchema),
  authController.changePassword
);

module.exports = router;

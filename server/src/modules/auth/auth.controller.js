const authService = require('./auth.service');
const { success, error } = require('../../utils/response');

const REFRESH_COOKIE_NAME = 'kgms_refresh_token';
const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

class AuthController {
  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const ipAddress = req.ip || req.connection.remoteAddress;
      const userAgent = req.headers['user-agent'];

      const result = await authService.login(email, password, ipAddress, userAgent);

      // Set httpOnly cookie for refresh token
      res.cookie(REFRESH_COOKIE_NAME, result.refreshToken, COOKIE_OPTIONS);

      return success(res, {
        user: result.user,
        accessToken: result.accessToken,
      }, 'Login successful');
    } catch (err) {
      next(err);
    }
  }

  async refresh(req, res, next) {
    try {
      const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME] || req.body?.refreshToken;
      const result = await authService.refresh(refreshToken);
      return success(res, result, 'Token refreshed successfully');
    } catch (err) {
      next(err);
    }
  }

  async logout(req, res, next) {
    try {
      const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME] || req.body?.refreshToken;
      await authService.logout(refreshToken);
      res.clearCookie(REFRESH_COOKIE_NAME, COOKIE_OPTIONS);
      return success(res, null, 'Logged out successfully');
    } catch (err) {
      next(err);
    }
  }

  async changePassword(req, res, next) {
    try {
      const result = await authService.changePassword(
        req.user.userId,
        req.body.currentPassword,
        req.body.newPassword
      );
      return success(res, result, 'Password updated');
    } catch (err) {
      next(err);
    }
  }

  async me(req, res, next) {
    try {
      const user = await authService.getMe(req.user.userId);
      return success(res, user, 'Profile retrieved');
    } catch (err) {
      next(err);
    }
  }

  async forgotPassword(req, res, next) {
    try {
      const emailInput = String(req.body?.email || '').trim().toLowerCase();
      if (!emailInput) {
        return error(res, 'Email address is required', 400, [], 'VALIDATION_ERROR');
      }
      const User = require('../users/user.model');
      const AuditLog = require('../administration/auditLog.model');
      const user = await User.findOne({ email: emailInput, isDeleted: false }).select('_id email');
      if (user) {
        await AuditLog.create({
          actor: user._id,
          action: 'PASSWORD_RESET_REQUESTED',
          module: 'auth',
          entityType: 'User',
          entityId: user._id,
          newValue: { email: user.email },
        });
      }
      return success(
        res,
        { requested: true },
        'If an account exists for that email, a reset request has been logged for administrator approval.'
      );
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new AuthController();


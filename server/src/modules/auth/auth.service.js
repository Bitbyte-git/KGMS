const User = require('../users/user.model');
const Role = require('../users/role.model');
const Session = require('../users/session.model');
const { comparePassword, hashPassword, validatePasswordPolicy } = require('../../utils/passwordHelpers');
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  hashToken,
  buildTokenPayload,
} = require('../../utils/tokenHelpers');

class AuthService {
  async login(email, password, ipAddress, userAgent) {
    const user = await User.findOne({ email: email.toLowerCase(), isDeleted: false })
      .populate('role')
      .populate('department');

    if (!user) {
      const err = new Error('Invalid email or password');
      err.statusCode = 401;
      err.code = 'AUTH_INVALID_CREDENTIALS';
      throw err;
    }

    if (!user.isActive) {
      const err = new Error('Account is deactivated. Contact system administrator.');
      err.statusCode = 403;
      err.code = 'AUTH_ACCOUNT_DISABLED';
      throw err;
    }

    if (user.lockedUntil && user.lockedUntil > new Date()) {
      const remainingMin = Math.ceil((user.lockedUntil - new Date()) / 60000);
      const err = new Error(`Account temporarily locked. Try again in ${remainingMin} minute(s).`);
      err.statusCode = 423;
      err.code = 'AUTH_ACCOUNT_LOCKED';
      throw err;
    }

    const isMatch = await comparePassword(password, user.passwordHash);
    if (!isMatch) {
      user.failedLoginCount = (user.failedLoginCount || 0) + 1;
      if (user.failedLoginCount >= 5) {
        user.lockedUntil = new Date(Date.now() + 15 * 60 * 1000); // 15 mins lock
      }
      await user.save();

      const err = new Error('Invalid email or password');
      err.statusCode = 401;
      err.code = 'AUTH_INVALID_CREDENTIALS';
      throw err;
    }

    // Reset failed logins on success
    user.failedLoginCount = 0;
    user.lockedUntil = null;
    user.lastLoginAt = new Date();
    await user.save();

    const tokenPayload = buildTokenPayload(user);
    const accessToken = signAccessToken(tokenPayload);
    const refreshToken = signRefreshToken({ userId: user._id.toString() });

    // Store session in DB
    const refreshTokenHash = hashToken(refreshToken);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await Session.create({
      user: user._id,
      refreshTokenHash,
      ipAddress,
      userAgent,
      expiresAt,
    });

    return {
      user: {
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
        department: user.department,
        allowedEditions: user.allowedEditions,
        permissions: tokenPayload.permissions,
        mustChangePassword: Boolean(user.mustChangePassword),
      },
      accessToken,
      refreshToken,
    };
  }

  async refresh(refreshToken) {
    if (!refreshToken) {
      const err = new Error('Refresh token missing');
      err.statusCode = 401;
      err.code = 'AUTH_MISSING_TOKEN';
      throw err;
    }

    let decoded;
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch (e) {
      const err = new Error('Invalid or expired refresh token');
      err.statusCode = 401;
      err.code = 'AUTH_TOKEN_EXPIRED';
      throw err;
    }

    const tokenHash = hashToken(refreshToken);
    const session = await Session.findOne({ refreshTokenHash: tokenHash, isRevoked: false });
    if (!session || session.expiresAt < new Date()) {
      const err = new Error('Session has expired or was revoked');
      err.statusCode = 401;
      err.code = 'AUTH_SESSION_EXPIRED';
      throw err;
    }

    const user = await User.findById(decoded.userId)
      .populate('role')
      .populate('department');

    if (!user || !user.isActive || user.isDeleted) {
      const err = new Error('User not found or account inactive');
      err.statusCode = 401;
      err.code = 'AUTH_USER_INACTIVE';
      throw err;
    }

    const tokenPayload = buildTokenPayload(user);
    const accessToken = signAccessToken(tokenPayload);
    return { accessToken };
  }

  async logout(refreshToken) {
    if (refreshToken) {
      const tokenHash = hashToken(refreshToken);
      await Session.updateOne({ refreshTokenHash: tokenHash }, { isRevoked: true });
    }
  }

  async getMe(userId) {
    const user = await User.findById(userId)
      .populate('role')
      .populate('department');

    if (!user) {
      const err = new Error('User not found');
      err.statusCode = 404;
      err.code = 'USER_NOT_FOUND';
      throw err;
    }

    const tokenPayload = buildTokenPayload(user);
    return {
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      mobile: user.mobile,
      role: user.role,
      department: user.department,
      allowedEditions: user.allowedEditions,
      permissions: tokenPayload.permissions,
      mustChangePassword: Boolean(user.mustChangePassword),
    };
  }

  async changePassword(userId, currentPassword, newPassword) {
    const user = await User.findById(userId);
    if (!user || user.isDeleted) {
      const err = new Error('User not found');
      err.statusCode = 404;
      err.code = 'USER_NOT_FOUND';
      throw err;
    }

    const matches = await comparePassword(currentPassword, user.passwordHash);
    if (!matches) {
      const err = new Error('Current password is incorrect');
      err.statusCode = 400;
      err.code = 'AUTH_INVALID_PASSWORD';
      throw err;
    }

    const policyErrors = validatePasswordPolicy(newPassword);
    if (policyErrors.length) {
      const err = new Error(policyErrors[0]);
      err.statusCode = 400;
      err.code = 'AUTH_PASSWORD_POLICY';
      throw err;
    }

    user.passwordHash = await hashPassword(newPassword);
    user.mustChangePassword = false;
    user.passwordChangedAt = new Date();
    user.failedLoginCount = 0;
    user.lockedUntil = null;
    await user.save();

    return { mustChangePassword: false };
  }
}

module.exports = new AuthService();


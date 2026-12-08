const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  hashToken,
  buildTokenPayload,
} = require('./tokenHelpers');

describe('Token Helpers & RBAC Payload Builder', () => {
  it('should sign and verify refresh tokens', () => {
    const payload = { userId: '507f1f77bcf86cd799439011' };
    const token = signRefreshToken(payload);
    expect(typeof token).toBe('string');

    const decoded = verifyRefreshToken(token);
    expect(decoded.userId).toBe(payload.userId);
  });

  it('should generate SHA-256 hash for database storage', () => {
    const token = 'sample_random_token_12345';
    const hash = hashToken(token);
    expect(hash).toHaveLength(64); // sha256 hex length
  });

  it('should merge role permissions and user overrides properly', () => {
    const mockUser = {
      _id: { toString: () => 'user-123' },
      email: 'sales@kgmsenergy.com',
      role: {
        name: 'Sales Executive',
        defaultPermissions: {
          crm: ['view', 'create', 'edit'],
          quotations: ['view', 'create'],
        },
      },
      allowedEditions: ['HONDA', 'CUMMINS'],
      permissions: {
        crm: ['view', 'create', 'edit', 'delete'], // User override adds delete
      },
    };

    const payload = buildTokenPayload(mockUser);
    expect(payload.userId).toBe('user-123');
    expect(payload.allowedEditions).toEqual(['HONDA', 'CUMMINS']);
    expect(payload.permissions.crm).toEqual(['view', 'create', 'edit', 'delete']);
    expect(payload.permissions.quotations).toEqual(['view', 'create']);
    expect(payload.permissions.inventory).toEqual([]);
  });
});


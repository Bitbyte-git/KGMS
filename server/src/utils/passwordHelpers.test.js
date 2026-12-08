const { hashPassword, comparePassword, validatePasswordPolicy } = require('./passwordHelpers');

describe('Password Helpers', () => {
  it('should hash a password and correctly compare it', async () => {
    const raw = 'Secure@12345';
    const hash = await hashPassword(raw);
    expect(hash).not.toBe(raw);

    const isMatch = await comparePassword(raw, hash);
    expect(isMatch).toBe(true);

    const isWrongMatch = await comparePassword('Wrong@123', hash);
    expect(isWrongMatch).toBe(false);
  });

  it('should validate strong passwords according to enterprise policy', () => {
    const valid = validatePasswordPolicy('Valid@Pass123');
    expect(valid).toHaveLength(0);

    const weak = validatePasswordPolicy('weak');
    expect(weak.length).toBeGreaterThan(0);
    expect(weak).toContain('Password must be at least 8 characters');
  });
});


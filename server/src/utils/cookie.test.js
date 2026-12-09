const { parseCookies } = require('./cookie');

describe('cookie parser', () => {
  it('keeps values that contain equals signs', () => {
    const cookies = parseCookies('kgms_refresh_token=abc=def; other=1');
    expect(cookies.kgms_refresh_token).toBe('abc=def');
    expect(cookies.other).toBe('1');
  });
});

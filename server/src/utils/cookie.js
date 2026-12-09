/**
 * Minimal cookie read/write so login can set an httpOnly refresh cookie
 * without a separate parser dependency.
 */

const parseCookies = (header = '') => {
  const cookies = {};
  if (!header) return cookies;
  header.split(';').forEach((part) => {
    const separator = part.indexOf('=');
    if (separator === -1) return;
    const name = part.slice(0, separator).trim();
    const raw = part.slice(separator + 1).trim();
    if (!name) return;
    try {
      cookies[name] = decodeURIComponent(raw);
    } catch {
      cookies[name] = raw;
    }
  });
  return cookies;
};

const appendSetCookie = (res, cookie) => {
  const existing = res.getHeader('Set-Cookie');
  if (!existing) {
    res.setHeader('Set-Cookie', cookie);
    return;
  }
  const list = Array.isArray(existing) ? existing : [existing];
  res.setHeader('Set-Cookie', [...list, cookie]);
};

const attachCookies = (req, res, next) => {
  req.cookies = parseCookies(req.headers.cookie);

  res.cookie = (name, value, options = {}) => {
    const parts = [`${name}=${encodeURIComponent(value)}`, 'Path=/'];
    if (options.maxAge != null) parts.push(`Max-Age=${Math.floor(Number(options.maxAge) / 1000)}`);
    if (options.httpOnly) parts.push('HttpOnly');
    if (options.secure) parts.push('Secure');
    if (options.sameSite) {
      const site = String(options.sameSite);
      parts.push(`SameSite=${site.charAt(0).toUpperCase()}${site.slice(1)}`);
    }
    appendSetCookie(res, parts.join('; '));
  };

  res.clearCookie = (name, options = {}) => {
    res.cookie(name, '', { ...options, maxAge: 0 });
  };

  next();
};

module.exports = { parseCookies, attachCookies };

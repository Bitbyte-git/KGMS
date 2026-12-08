const jwt = require('jsonwebtoken');
const config = require('../config/env');
const { requireAdminAuth } = require('./auth.middleware');
const { checkPermission } = require('./rbac.middleware');

const makeRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe('CWB v3.2 Single ADMIN Authorization Middlewares', () => {
  it('requireAdminAuth rejects missing bearer token with 401', () => {
    const req = { headers: {} };
    const res = makeRes();
    const next = jest.fn();

    requireAdminAuth(req, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('requireAdminAuth blocks non-admin token with 403', () => {
    const token = jwt.sign(
      { userId: 'u1', roleCode: 'STAFF', permissions: { crm: ['view'] } },
      config.jwt.accessSecret
    );
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = makeRes();
    const next = jest.fn();

    requireAdminAuth(req, res, next);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it('requireAdminAuth allows ADMIN role token', () => {
    const token = jwt.sign(
      { userId: 'u2', roleCode: 'ADMIN', permissions: { '*': ['*'] } },
      config.jwt.accessSecret
    );
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = makeRes();
    const next = jest.fn();

    requireAdminAuth(req, res, next);
    expect(next).toHaveBeenCalledTimes(1);
  });

  it('checkPermission blocks non-admin user without module permission', () => {
    const middleware = checkPermission('finance', 'view');
    const req = { user: { roleCode: 'VIEWER', permissions: { crm: ['view'] } } };
    const res = makeRes();
    const next = jest.fn();

    middleware(req, res, next);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it('checkPermission allows ADMIN user across all modules', () => {
    const middleware = checkPermission('finance', 'edit');
    const req = { user: { roleCode: 'ADMIN', permissions: { '*': ['*'] } } };
    const res = makeRes();
    const next = jest.fn();

    middleware(req, res, next);
    expect(next).toHaveBeenCalledTimes(1);
  });
});

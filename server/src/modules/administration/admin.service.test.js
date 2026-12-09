jest.mock('../users/user.model', () => {
  const mockSave = jest.fn().mockResolvedValue(true);
  const MockUser = jest.fn().mockImplementation((data) => ({
    ...data,
    _id: 'user-new-1',
    save: mockSave,
  }));
  MockUser.find = jest.fn();
  MockUser.findOne = jest.fn();
  MockUser.countDocuments = jest.fn();
  return MockUser;
});
jest.mock('../users/role.model', () => ({ find: jest.fn() }));
jest.mock('../users/department.model', () => ({ find: jest.fn() }));
jest.mock('../users/systemSetting.model', () => ({ find: jest.fn(), findOneAndUpdate: jest.fn() }));
jest.mock('../users/auditLog.model', () => ({
  create: jest.fn().mockResolvedValue({ _id: 'audit-1' }),
  find: jest.fn(),
}));
jest.mock('../users/notification.model', () => ({}));
jest.mock('../users/session.model', () => ({ find: jest.fn(), findByIdAndUpdate: jest.fn() }));
jest.mock('../../utils/passwordHelpers', () => ({
  hashPassword: jest.fn().mockResolvedValue('hashed-secret'),
}));

const User = require('../users/user.model');
const AuditLog = require('../users/auditLog.model');
const adminService = require('./admin.service');

describe('AdminService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('listUsers returns paginated users with search filter', async () => {
    const mockUsers = [{ _id: 'u1', email: 'admin@kgmsenergy.com', firstName: 'Super' }];
    const chain = {
      populate: jest.fn().mockReturnThis(),
      sort: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      lean: jest.fn().mockResolvedValue(mockUsers),
    };
    User.find.mockReturnValue(chain);
    User.countDocuments.mockResolvedValue(1);

    const result = await adminService.listUsers({ search: 'admin', page: '1', limit: '10' });

    expect(User.find).toHaveBeenCalledWith(
      expect.objectContaining({
        isDeleted: false,
        $or: expect.any(Array),
      })
    );
    expect(result.items).toEqual(mockUsers);
    expect(result.meta.total).toBe(1);
  });

  it('getUserById throws 404 when user does not exist', async () => {
    User.findOne.mockReturnValue({
      populate: jest.fn().mockReturnValue({
        populate: jest.fn().mockReturnValue({
          lean: jest.fn().mockResolvedValue(null),
        }),
      }),
    });

    await expect(adminService.getUserById('missing-id')).rejects.toMatchObject({
      message: 'User not found',
      statusCode: 404,
    });
  });

  it('createUser hashes password, saves user, and writes audit log', async () => {
    User.findOne.mockResolvedValue(null);

    const created = await adminService.createUser(
      {
        email: 'newadmin@kgmsenergy.com',
        password: 'Password123!',
        firstName: 'New',
        lastName: 'Admin',
        role: 'role-admin',
      },
      'creator-1'
    );

    expect(created.email).toBe('newadmin@kgmsenergy.com');
    expect(created.passwordHash).toBe('hashed-secret');
    expect(AuditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        actor: 'creator-1',
        action: 'CREATE',
        module: 'administration',
        entityType: 'User',
      })
    );
  });

  it('createUser throws 409 when email already exists', async () => {
    User.findOne.mockResolvedValue({ _id: 'existing-1', email: 'dup@kgmsenergy.com' });

    await expect(
      adminService.createUser(
        { email: 'dup@kgmsenergy.com', password: 'Password123!' },
        'creator-1'
      )
    ).rejects.toMatchObject({
      statusCode: 409,
    });
  });
});

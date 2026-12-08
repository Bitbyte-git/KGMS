const User = require('../../modules/users/user.model');
const Role = require('../../modules/users/role.model');
const Department = require('../../modules/users/department.model');
const { hashPassword } = require('../../utils/passwordHelpers');
const config = require('../../config/env');

const seedSuperAdmin = async () => {
  const existing = await User.findOne({ email: config.seed.adminEmail });
  if (existing) {
    console.log('✓ Super Admin already exists – skipping');
    return;
  }

  const role = await Role.findOne({ name: 'Super Admin' });
  if (!role) throw new Error('Super Admin role not found – run roles seed first');

  const dept = await Department.findOne({ code: 'ADMIN' });

  const passwordHash = await hashPassword(config.seed.adminPassword);

  const user = await User.create({
    employeeId:  'EMP-00001',
    firstName:   config.seed.adminFirstName,
    lastName:    config.seed.adminLastName,
    email:       config.seed.adminEmail,
    passwordHash,
    mobile:      '',
    role:        role._id,
    department:  dept?._id,
    allowedEditions: ['HONDA', 'CUMMINS', 'SOLAR'],
    isActive:    true,
    mustChangePassword: true,
  });

  console.log(`✓ Super Admin created: ${user.email}`);
  console.log(`  ⚠  Default password set. User must change it on first login.`);
};

module.exports = seedSuperAdmin;

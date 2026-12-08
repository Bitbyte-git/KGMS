const Department = require('../../modules/users/department.model');

const DEPARTMENTS = [
  { name: 'Sales',           code: 'SALES' },
  { name: 'Service',         code: 'SERVICE' },
  { name: 'Inventory',       code: 'INVENTORY' },
  { name: 'Finance',         code: 'FINANCE' },
  { name: 'Administration',  code: 'ADMIN' },
  { name: 'Management',      code: 'MGMT' },
];

const seedDepartments = async () => {
  for (const dept of DEPARTMENTS) {
    await Department.findOneAndUpdate(
      { code: dept.code },
      { $set: dept },
      { upsert: true, new: true }
    );
  }
  console.log(`✓ Seeded ${DEPARTMENTS.length} departments`);
};

module.exports = seedDepartments;

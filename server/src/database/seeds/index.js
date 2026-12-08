require('dotenv').config({ path: require('path').resolve(__dirname, '../../../.env') });
const connectDB          = require('../../config/database');
const seedRoles          = require('./roles.seed');
const seedDepartments    = require('./departments.seed');
const seedSystemSettings = require('./systemSettings.seed');
const seedComponentMasters = require('./componentMasters.seed');
const seedSuperAdmin     = require('./superAdmin.seed');

const run = async () => {
  await connectDB();
  console.log('\n── KGMS ERP Database Seed ──────────────────');
  await seedRoles();
  await seedDepartments();
  await seedSystemSettings();
  await seedComponentMasters();
  await seedSuperAdmin();
  console.log('── Seed complete ───────────────────────────\n');
  process.exit(0);
};

run().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});

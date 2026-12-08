const ComponentMaster = require('../../modules/component-lifecycle/componentMaster.model');

const COMPONENT_MASTERS = [
  { name: 'Engine Oil',    code: 'ENG_OIL',    defaultServiceIntervalDays: 180, defaultLifecycleDays: 365, applicableEditions: ['HONDA','CUMMINS'] },
  { name: 'Oil Filter',    code: 'OIL_FILTER',  defaultServiceIntervalDays: 180, defaultLifecycleDays: 365, applicableEditions: ['HONDA','CUMMINS'] },
  { name: 'Fuel Filter',   code: 'FUEL_FILTER', defaultServiceIntervalDays: 365, defaultLifecycleDays: 730, applicableEditions: ['HONDA','CUMMINS'] },
  { name: 'Air Filter',    code: 'AIR_FILTER',  defaultServiceIntervalDays: 180, defaultLifecycleDays: 730, applicableEditions: ['HONDA','CUMMINS'] },
  { name: 'Coolant',       code: 'COOLANT',     defaultServiceIntervalDays: 365, defaultLifecycleDays: 730, applicableEditions: ['HONDA','CUMMINS'] },
  { name: 'Battery',       code: 'BATTERY',     defaultServiceIntervalDays: 365, defaultLifecycleDays: 1095, applicableEditions: ['HONDA','CUMMINS'] },
  { name: 'Drive Belt',    code: 'DRIVE_BELT',  defaultServiceIntervalDays: 365, defaultLifecycleDays: 1095, applicableEditions: ['HONDA','CUMMINS'] },
  { name: 'Fuel Injector', code: 'INJECTOR',    defaultServiceIntervalDays: 730, defaultLifecycleDays: 1825, applicableEditions: ['CUMMINS'] },
  { name: 'Solar Panel',   code: 'SOLAR_PANEL', defaultServiceIntervalDays: 365, defaultLifecycleDays: 7300, applicableEditions: ['SOLAR'] },
  { name: 'Solar Inverter',code: 'SOLAR_INV',   defaultServiceIntervalDays: 365, defaultLifecycleDays: 3650, applicableEditions: ['SOLAR'] },
  { name: 'Solar Battery', code: 'SOLAR_BAT',   defaultServiceIntervalDays: 365, defaultLifecycleDays: 1825, applicableEditions: ['SOLAR'] },
];

const seedComponentMasters = async () => {
  for (const component of COMPONENT_MASTERS) {
    await ComponentMaster.findOneAndUpdate(
      { code: component.code },
      { $set: component },
      { upsert: true, new: true }
    );
  }
  console.log(`✓ Seeded ${COMPONENT_MASTERS.length} component masters`);
};

module.exports = seedComponentMasters;

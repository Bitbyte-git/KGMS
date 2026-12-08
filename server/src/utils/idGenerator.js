/**
 * generateHumanId(Model, prefix, field = 'customId')
 * Finds the latest document, extracts the numeric suffix, increments and zero-pads to 5 digits.
 * Example: generateHumanId(Customer, 'CUST') → 'CUST-00001'
 */
const generateHumanId = async (Model, prefix, field = 'customId') => {
  const latest = await Model.findOne(
    { [field]: new RegExp(`^${prefix}-`) },
    { [field]: 1 },
    { sort: { [field]: -1 } }
  ).lean();

  let next = 1;
  if (latest && latest[field]) {
    const parts = latest[field].split('-');
    const num = parseInt(parts[parts.length - 1], 10);
    if (!isNaN(num)) next = num + 1;
  }
  return `${prefix}-${String(next).padStart(5, '0')}`;
};

/**
 * generateEditionId(Model, prefix, edition, field = 'customId')
 * Example: generateEditionId(SalesOrder, 'SO', 'HONDA') → 'SO-HONDA-2026-00001'
 */
const generateEditionId = async (Model, prefix, edition, field = 'customId') => {
  const year = new Date().getFullYear();
  const pattern = `^${prefix}-${edition}-${year}-`;
  const latest = await Model.findOne(
    { [field]: new RegExp(pattern) },
    { [field]: 1 },
    { sort: { [field]: -1 } }
  ).lean();

  let next = 1;
  if (latest && latest[field]) {
    const parts = latest[field].split('-');
    const num = parseInt(parts[parts.length - 1], 10);
    if (!isNaN(num)) next = num + 1;
  }
  return `${prefix}-${edition}-${year}-${String(next).padStart(5, '0')}`;
};

module.exports = { generateHumanId, generateEditionId };

const Role = require('../modules/users/role.model');
const User = require('../modules/users/user.model');
const Notification = require('../modules/users/notification.model');
const notificationAdapter = require('../integrations/notifications');

async function usersForRoles(roleNames) {
  const roles = await Role.find({ name: { $in: roleNames } }).select('_id').lean();
  if (!roles.length) return [];
  return User.find({
    role: { $in: roles.map((role) => role._id) },
    isActive: true,
    isDeleted: false,
  })
    .select('_id email firstName lastName')
    .lean();
}

async function fallbackAdmins() {
  const admins = await usersForRoles(['Super Admin', 'Administrator']);
  if (admins.length) return admins;
  const anyUser = await User.findOne({ isActive: true, isDeleted: false }).select('_id email').lean();
  return anyUser ? [anyUser] : [];
}

function uniqueUsers(users) {
  const seen = new Set();
  const list = [];
  for (const user of users) {
    if (!user?._id) continue;
    const id = String(user._id);
    if (seen.has(id)) continue;
    seen.add(id);
    list.push(user);
  }
  return list;
}

async function notifyMany({
  recipients,
  type,
  title,
  body,
  relatedEntity,
  relatedId,
  businessEdition,
  email,
}) {
  const list = uniqueUsers(recipients);
  if (!list.length) return 0;

  await Notification.insertMany(
    list.map((user) => ({
      recipient: user._id,
      type,
      title,
      body,
      relatedEntity,
      relatedId,
      businessEdition,
      deliveredVia: email ? ['IN_APP', 'EMAIL'] : ['IN_APP'],
    }))
  );

  if (email) {
    await notificationAdapter.send({ to: email, subject: title, body });
  }

  return list.length;
}

module.exports = { usersForRoles, fallbackAdmins, notifyMany, uniqueUsers };

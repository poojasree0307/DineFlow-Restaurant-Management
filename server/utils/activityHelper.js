const Activity = require('../models/Activity');

// Record a recent-activity entry so the admin dashboard can display live history
const logActivity = async ({ type, action, description, user = null }) => {
  try {
    await Activity.create({ type, action, description, user });
  } catch (err) {
    // Never break the main request because of activity logging
    console.error('Activity log error:', err.message);
  }
};

module.exports = { logActivity };

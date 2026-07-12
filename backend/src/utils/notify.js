const Notification = require('../models/Notification');

/**
 * Creates a notification row and pushes it live over Socket.io
 * to whichever browser tabs have joined `user:<userId>`.
 */
async function createNotification(io, { userId, issueId, type, title, message }) {
  if (!userId) return null;
  const notif = await Notification.create({
    user: userId,
    issue: issueId || null,
    type,
    title,
    message
  });
  const json = notif.toJSON();
  if (io) io.to(`user:${userId}`).emit('notification', json);
  return json;
}

module.exports = { createNotification };

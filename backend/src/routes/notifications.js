const router = require('express').Router();
const Notification = require('../models/Notification');
const { requireAuth } = require('../middleware/auth');

router.get('/', requireAuth, async (req, res) => {
  const notifications = await Notification.find({ user: req.user._id })
    .sort({ created_at: -1 })
    .limit(30);
  res.json({ notifications: notifications.map(n => n.toJSON()) });
});

router.get('/unread-count', requireAuth, async (req, res) => {
  const count = await Notification.countDocuments({ user: req.user._id, read: false });
  res.json({ count });
});

router.patch('/read-all', requireAuth, async (req, res) => {
  await Notification.updateMany({ user: req.user._id, read: false }, { $set: { read: true } });
  res.json({ ok: true });
});

module.exports = router;

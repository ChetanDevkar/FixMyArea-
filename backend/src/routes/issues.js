const router = require('express').Router();
const Issue = require('../models/Issue');
const Upvote = require('../models/Upvote');
const Comment = require('../models/Comment');
const { requireAuth, optionalAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { createNotification } = require('../utils/notify');

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// ---------- GET /api/issues ----------
router.get('/', async (req, res) => {
  try {
    const { category, status, search } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (status) filter.status = status;
    if (search) {
      const re = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ title: re }, { area: re }];
    }
    const issues = await Issue.find(filter).sort({ created_at: -1 });
    res.json({ issues: issues.map(i => i.toJSON()) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---------- GET /api/issues/mine ----------
// (must be defined before /:id so "mine" isn't treated as an id)
router.get('/mine', requireAuth, async (req, res) => {
  const issues = await Issue.find({ reporter: req.user._id }).sort({ created_at: -1 });
  res.json({ issues: issues.map(i => i.toJSON()) });
});

// ---------- GET /api/issues/duplicate?title=&area= ----------
router.get('/duplicate', async (req, res) => {
  const { title, area } = req.query;
  if (!title || title.trim().length < 4 || !area || !area.trim()) {
    return res.json({ issue: null });
  }
  const issue = await Issue.findOne({
    area: new RegExp(`^${escapeRegex(area.trim())}$`, 'i'),
    title: new RegExp(escapeRegex(title.trim()), 'i')
  });
  res.json({ issue: issue ? issue.toJSON() : null });
});

// ---------- GET /api/issues/:id ----------
router.get('/:id', async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) {
      console.warn(`[GET /issues/${req.params.id}] No document with this id exists.`);
      return res.status(404).json({ error: 'Issue not found.' });
    }
    res.json({ issue: issue.toJSON() });
  } catch (err) {
    console.warn(`[GET /issues/${req.params.id}] ${err.name}: ${err.message}`);
    res.status(404).json({ error: 'Issue not found.' });
  }
});

// ---------- POST /api/issues ----------
router.post('/', requireAuth, upload.single('photo'), async (req, res) => {
  try {
    const { title, category, description, area, severity, date_spotted, contactName } = req.body;
    if (!title || !category || !description || !area || !severity || !date_spotted) {
      return res.status(400).json({ error: 'Missing required fields.' });
    }

    const image_url = req.file ? `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}` : null;

    const issue = await Issue.create({
      title,
      category,
      description,
      area,
      severity,
      date_spotted: new Date(date_spotted),
      image_url,
      reporter: req.user._id,
      reporter_name: contactName || req.user.full_name || req.user.email
    });

    const io = req.app.get('io');
    await createNotification(io, {
      userId: req.user._id.toString(),
      issueId: issue._id.toString(),
      type: 'submitted',
      title: 'Report submitted',
      message: `Your report "${issue.title}" is now live on the Explore page.`
    });

    res.status(201).json({ issue: issue.toJSON() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---------- PATCH /api/issues/:id ----------
router.patch('/:id', requireAuth, async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ error: 'Issue not found.' });

    const isAdmin = ['admin', 'moderator'].includes(req.user.role);
    const isOwnerPending =
      issue.reporter &&
      issue.reporter.toString() === req.user._id.toString() &&
      issue.status === 'Reported';

    if (!isAdmin && !isOwnerPending) {
      return res.status(403).json({ error: 'You are not allowed to update this issue.' });
    }

    const before = issue.status;
    if (req.body.title !== undefined) issue.title = req.body.title;
    if (req.body.status !== undefined) issue.status = req.body.status;
    await issue.save();

    if (req.body.status !== undefined && req.body.status !== before && issue.reporter) {
      const isResolved = issue.status === 'Resolved';
      const io = req.app.get('io');
      await createNotification(io, {
        userId: issue.reporter.toString(),
        issueId: issue._id.toString(),
        type: isResolved ? 'resolved' : 'status_update',
        title: isResolved ? 'Issue resolved' : 'Status updated',
        message: isResolved
          ? `Good news — "${issue.title}" has been marked Resolved.`
          : `"${issue.title}" is now ${issue.status}.`
      });
    }

    res.json({ issue: issue.toJSON() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---------- DELETE /api/issues/:id ----------
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ error: 'Issue not found.' });

    const isAdmin = ['admin', 'moderator'].includes(req.user.role);
    const isOwnerPending =
      issue.reporter &&
      issue.reporter.toString() === req.user._id.toString() &&
      issue.status === 'Reported';

    if (!isAdmin && !isOwnerPending) {
      return res.status(403).json({ error: 'You can only delete your own pending reports.' });
    }

    await issue.deleteOne();
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---------- POST /api/issues/:id/upvote (toggle) ----------
router.post('/:id/upvote', requireAuth, async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ error: 'Issue not found.' });

    const existing = await Upvote.findOne({ issue: issue._id, user: req.user._id });
    let voted;
    if (existing) {
      await existing.deleteOne();
      issue.upvote_count = Math.max(0, issue.upvote_count - 1);
      voted = false;
    } else {
      await Upvote.create({ issue: issue._id, user: req.user._id });
      issue.upvote_count += 1;
      voted = true;
    }
    await issue.save();
    res.json({ voted, upvotes: issue.upvote_count });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---------- GET /api/issues/:id/voted ----------
router.get('/:id/voted', optionalAuth, async (req, res) => {
  if (!req.user) return res.json({ voted: false });
  const existing = await Upvote.findOne({ issue: req.params.id, user: req.user._id });
  res.json({ voted: !!existing });
});

// ---------- GET /api/issues/:id/comments ----------
router.get('/:id/comments', async (req, res) => {
  const comments = await Comment.find({ issue: req.params.id }).sort({ created_at: 1 });
  res.json({ comments: comments.map(c => c.toJSON()) });
});

// ---------- POST /api/issues/:id/comments ----------
router.post('/:id/comments', requireAuth, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) return res.status(400).json({ error: 'Comment text is required.' });

    const comment = await Comment.create({
      issue: req.params.id,
      author: req.user._id,
      author_name: req.user.full_name || req.user.email,
      text: text.trim()
    });

    res.status(201).json({ comment: comment.toJSON() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

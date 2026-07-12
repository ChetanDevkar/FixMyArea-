require('dotenv').config({ override: true });
const mongoose = require('mongoose');
const Issue = require('./src/models/Issue');
const Comment = require('./src/models/Comment');
const Upvote = require('./src/models/Upvote');
const Notification = require('./src/models/Notification');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/fixmyarea';

(async () => {
  try {
    await mongoose.connect(MONGODB_URI);

    const issueCount = await Issue.countDocuments();
    const commentCount = await Comment.countDocuments();
    const upvoteCount = await Upvote.countDocuments();
    const notifCount = await Notification.countDocuments();

    await Issue.deleteMany({});
    await Comment.deleteMany({});
    await Upvote.deleteMany({});
    await Notification.deleteMany({});

    console.log(`✅ Cleared ${issueCount} issue(s), ${commentCount} comment(s), ${upvoteCount} upvote(s), ${notifCount} notification(s).`);
    console.log('User accounts were left untouched — only issue-related data was removed.');
    console.log('Run "npm run seed" if you want the 10 sample issues back.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Clear failed:', err.message);
    process.exit(1);
  }
})();

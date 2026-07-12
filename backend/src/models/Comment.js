const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  issue:       { type: mongoose.Schema.Types.ObjectId, ref: 'Issue', required: true },
  author:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  author_name: { type: String, default: 'Anonymous' },
  text:        { type: String, required: true },
}, {
  timestamps: { createdAt: 'created_at', updatedAt: false },
  toJSON: {
    transform(doc, ret) {
      ret.id = ret._id.toString();
      ret.issue_id = ret.issue ? ret.issue.toString() : null;
      ret.author_id = ret.author ? ret.author.toString() : null;
      delete ret._id;
      delete ret.__v;
      delete ret.issue;
      delete ret.author;
      return ret;
    }
  }
});

module.exports = mongoose.model('Comment', commentSchema);

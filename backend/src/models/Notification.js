const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  issue:   { type: mongoose.Schema.Types.ObjectId, ref: 'Issue', default: null },
  type:    { type: String, required: true }, // 'submitted' | 'status_update' | 'resolved'
  title:   { type: String, required: true },
  message: { type: String, required: true },
  read:    { type: Boolean, default: false },
}, {
  timestamps: { createdAt: 'created_at', updatedAt: false },
  toJSON: {
    transform(doc, ret) {
      ret.id = ret._id.toString();
      ret.user_id = ret.user ? ret.user.toString() : null;
      ret.issue_id = ret.issue ? ret.issue.toString() : null;
      delete ret._id;
      delete ret.__v;
      delete ret.user;
      delete ret.issue;
      return ret;
    }
  }
});

module.exports = mongoose.model('Notification', notificationSchema);

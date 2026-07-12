const mongoose = require('mongoose');

const issueSchema = new mongoose.Schema({
  title:         { type: String, required: true, trim: true },
  category:      { type: String, required: true, enum: ['roads', 'garbage', 'electricity', 'water', 'safety'] },
  description:   { type: String, required: true },
  area:          { type: String, required: true, trim: true },
  severity:      { type: String, required: true, enum: ['Low', 'Medium', 'High'] },
  status:        { type: String, enum: ['Reported', 'In Progress', 'Resolved'], default: 'Reported' },
  date_spotted:  { type: Date, required: true },
  image_url:     { type: String, default: null },
  reporter:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  reporter_name: { type: String, default: 'Anonymous' },
  upvote_count:  { type: Number, default: 0 },
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  toJSON: {
    transform(doc, ret) {
      ret.id = ret._id.toString();
      ret.reporter_id = ret.reporter ? ret.reporter.toString() : null;
      ret.date_spotted = ret.date_spotted ? ret.date_spotted.toISOString().slice(0, 10) : null;
      delete ret._id;
      delete ret.__v;
      delete ret.reporter;
      return ret;
    }
  }
});

module.exports = mongoose.model('Issue', issueSchema);

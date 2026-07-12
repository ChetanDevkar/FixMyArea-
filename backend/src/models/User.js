const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email:         { type: String, required: true, unique: true, lowercase: true, trim: true },
  password_hash: { type: String, required: true },
  full_name:     { type: String, default: '' },
  role:          { type: String, enum: ['citizen', 'moderator', 'admin'], default: 'citizen' },
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  toJSON: {
    transform(doc, ret) {
      ret.id = ret._id.toString();
      delete ret._id;
      delete ret.__v;
      delete ret.password_hash;
      return ret;
    }
  }
});

module.exports = mongoose.model('User', userSchema);

require('dotenv').config({ override: true });
const mongoose = require('mongoose');
const Issue = require('./src/models/Issue');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/fixmyarea';
const PORT = process.env.PORT || 5000;
const BASE_URL = `http://localhost:${PORT}`;

(async () => {
  try {
    await mongoose.connect(MONGODB_URI);

    const broken = await Issue.find({ image_url: { $regex: '^/uploads/' } });
    if (!broken.length) {
      console.log('✅ No relative image URLs found — nothing to fix.');
      process.exit(0);
    }

    for (const issue of broken) {
      const fixedUrl = `${BASE_URL}${issue.image_url}`;
      issue.image_url = fixedUrl;
      await issue.save();
      console.log(`Fixed "${issue.title}" -> ${fixedUrl}`);
    }

    console.log(`✅ Fixed ${broken.length} issue(s).`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Fix failed:', err.message);
    process.exit(1);
  }
})();

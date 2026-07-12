require('dotenv').config({ override: true });
const mongoose = require('mongoose');
const Issue = require('./src/models/Issue');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/fixmyarea';

(async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    const issues = await Issue.find({}).sort({ created_at: -1 });

    if (!issues.length) {
      console.log('No issues in the database at all — nothing to click on yet.');
      console.log('Run "npm run seed" for sample data, or submit a new report from the site.');
      process.exit(0);
    }

    console.log(`Found ${issues.length} issue(s):\n`);
    issues.forEach(i => {
      console.log(`id: ${i._id}`);
      console.log(`  title: ${i.title}`);
      console.log(`  image_url: ${i.image_url || '(none)'}`);
      console.log(`  status: ${i.status}`);
      console.log('');
    });

    console.log('Compare the "id" values above with the ?id=... in your browser\'s address bar');
    console.log('on issue-details.html — if it doesn\'t match any id listed here, that\'s an old/');
    console.log('stale link (e.g. to an issue you already deleted or cleared).');
    process.exit(0);
  } catch (err) {
    console.error('❌ Could not list issues:', err.message);
    process.exit(1);
  }
})();

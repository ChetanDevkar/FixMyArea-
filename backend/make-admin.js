require('dotenv').config({ override: true });
const mongoose = require('mongoose');
const User = require('./src/models/User');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/fixmyarea';

const email = process.argv[2];

if (!email) {
  console.log('Usage: node make-admin.js you@example.com');
  process.exit(1);
}

(async () => {
  try {
    await mongoose.connect(MONGODB_URI);

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      console.log(`❌ No account found with email "${email}".`);
      console.log('   Check the spelling, or sign up with this email first.');
      process.exit(1);
    }

    if (user.role === 'admin') {
      console.log(`"${user.email}" is already an admin — nothing to change.`);
      process.exit(0);
    }

    user.role = 'admin';
    await user.save();
    console.log(`✅ "${user.email}" is now an admin.`);
    console.log('   Log out and back in on the site if you were already logged in,');
    console.log('   so the app picks up the new role.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Failed:', err.message);
    process.exit(1);
  }
})();

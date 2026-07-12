require('dotenv').config();
const mongoose = require('mongoose');
const Issue = require('./src/models/Issue');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/fixmyarea';

const seedIssues = [
  { title: "Broken Streetlight Near Bus Stop", category: "electricity", description: "The streetlight has not worked for 5 days, making the road unsafe after dark for commuters waiting at the stop.", area: "Pune Station Road", severity: "High", status: "Reported", date_spotted: "2026-07-08", reporter_name: "Chetan", upvote_count: 17 },
  { title: "Deep Pothole Causing Two-Wheeler Accidents", category: "roads", description: "A large pothole has formed near the market junction. Two riders have already skidded this week.", area: "FC Road, Pune", severity: "High", status: "In Progress", date_spotted: "2026-07-02", reporter_name: "Aditi", upvote_count: 42 },
  { title: "Overflowing Garbage Bin Behind Society Gate", category: "garbage", description: "The community bin has not been cleared in over a week and is now attracting stray animals.", area: "Kothrud, Pune", severity: "Medium", status: "Reported", date_spotted: "2026-07-06", reporter_name: "Rohan", upvote_count: 9 },
  { title: "Water Pipeline Leaking Onto Footpath", category: "water", description: "Clean water is leaking continuously from a cracked pipe joint, wasting supply and flooding the footpath.", area: "Aundh, Pune", severity: "Medium", status: "Resolved", date_spotted: "2026-06-20", reporter_name: "Sanika", upvote_count: 23 },
  { title: "Open Manhole Near School Crossing", category: "safety", description: "A manhole cover is missing right at the school crossing zone, posing a serious risk to children.", area: "Deccan Gymkhana, Pune", severity: "High", status: "In Progress", date_spotted: "2026-07-01", reporter_name: "Imran", upvote_count: 61 },
  { title: "Flickering Streetlights Along Park Path", category: "electricity", description: "Multiple streetlights flicker or switch off intermittently, leaving the jogging path dark in patches.", area: "Baner, Pune", severity: "Low", status: "Reported", date_spotted: "2026-07-07", reporter_name: "Neha", upvote_count: 6 },
  { title: "Illegal Dumping Ground Growing Near Nullah", category: "garbage", description: "Construction debris and household waste are being dumped near the drainage channel, blocking water flow.", area: "Warje, Pune", severity: "High", status: "Reported", date_spotted: "2026-06-30", reporter_name: "Vikram", upvote_count: 34 },
  { title: "Cracked Footpath Slabs Near Market", category: "roads", description: "Several footpath slabs are cracked and uneven, making it hard for elderly residents to walk safely.", area: "Camp, Pune", severity: "Low", status: "Resolved", date_spotted: "2026-06-15", reporter_name: "Farida", upvote_count: 12 },
  { title: "Low Water Pressure Across Block C", category: "water", description: "Residents in Block C have reported very low water pressure for the last three days during supply hours.", area: "Hadapsar, Pune", severity: "Medium", status: "In Progress", date_spotted: "2026-07-04", reporter_name: "Omkar", upvote_count: 19 },
  { title: "Unsafe Broken Railing on Foot Overbridge", category: "safety", description: "The railing on the pedestrian overbridge is broken at one section, creating a fall risk for commuters.", area: "Shivajinagar, Pune", severity: "High", status: "Reported", date_spotted: "2026-07-05", reporter_name: "Priya", upvote_count: 28 },
];

(async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    const count = await Issue.countDocuments();
    if (count > 0) {
      console.log(`Database already has ${count} issue(s) — skipping seed.`);
      console.log('Delete the "issues" collection first if you want to reseed from scratch.');
      process.exit(0);
    }
    await Issue.insertMany(seedIssues.map(i => ({ ...i, date_spotted: new Date(i.date_spotted) })));
    console.log(`✅ Seeded ${seedIssues.length} sample issues.`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  }
})();

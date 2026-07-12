require('dotenv').config({ override: true });
const express = require('express');
const cors = require('cors');
const path = require('path');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');

const authRoutes = require('./src/routes/auth');
const issueRoutes = require('./src/routes/issues');
const notificationRoutes = require('./src/routes/notifications');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.set('io', io);

// Same-origin now (frontend + API on one port), but keep CORS
// permissive in case someone opens the API from elsewhere.
app.use(cors());
app.use(express.json());

// Uploaded photos
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/issues', issueRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found.' }));

// The frontend lives one folder up from /backend
const FRONTEND_DIR = path.join(__dirname, '..');
app.use(express.static(FRONTEND_DIR));

// Root convenience redirect
app.get('/', (req, res) => res.redirect('/home.html'));

// Error handler (for anything thrown in the routes above)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: err.message || 'Server error.' });
});

// Real-time: browsers join a room named after their user id right after login
io.on('connection', (socket) => {
  socket.on('register', ({ userId }) => {
    if (userId) socket.join(`user:${userId}`);
  });
});

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/fixmyarea';

mongoose.connect(MONGODB_URI)
  .then(() => {
    server.listen(PORT, () => {
      console.log('');
      console.log(`✅ Connected to MongoDB at ${MONGODB_URI}`);
      console.log(`✅ FixMyArea is running — open this in your browser:`);
      console.log(`   http://localhost:${PORT}`);
      console.log('');
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection failed:', err.message);
    console.error('   Is MongoDB running? See backend/SETUP.md.');
    process.exit(1);
  });

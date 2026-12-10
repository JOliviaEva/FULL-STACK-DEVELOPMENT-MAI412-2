const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const mongoose = require('mongoose');

const { protect } = require('./middleware/auth');
const { notFound, errorHandler } = require('./middleware/error');

const app = express();

// Global middleware
app.use(cors({ origin: process.env.CLIENT_URL ? [process.env.CLIENT_URL, 'http://localhost:5173'] : true }));
app.use(express.json({ limit: '100kb' })); // JSON request bodies
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ success: true, data: { status: 'ok', db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected', time: new Date() } });
});

// REST API
app.use('/api/public', require('./routes/public.routes'));
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/tracks', protect, require('./routes/track.routes'));
app.use('/api/playlists', protect, require('./routes/playlist.routes'));
app.use('/api/folders', protect, require('./routes/folder.routes'));
app.use('/api/tags', protect, require('./routes/tag.routes'));
app.use('/api/feedback', protect, require('./routes/feedback.routes'));
app.use('/api', protect, require('./routes/misc.routes'));
app.use('/api', notFound);

// Serve the built React app (after `npm run build` in /frontend)
const dist = path.join(__dirname, '..', 'frontend', 'dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.use((req, res, next) => {
    if (req.method !== 'GET') return next();
    res.sendFile(path.join(dist, 'index.html'));
  });
}

app.use(notFound);
app.use(errorHandler);

module.exports = app;

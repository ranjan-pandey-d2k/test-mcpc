const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const logger = require('./middleware/logger');
const errorHandler = require('./middleware/errorHandler');
const routes = require('./routes');

const app = express();

// ── Security & parsing ────────────────────────────────────────────────────
app.use(helmet({ contentSecurityPolicy: false })); // CSP off so Google Fonts load in dev
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(logger);

// ── Static assets (landing page) ─────────────────────────────────────────
app.use(express.static(path.join(__dirname, '..', 'public')));

// ── Landing page ──────────────────────────────────────────────────────────
app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

// ── API Routes ────────────────────────────────────────────────────────────
app.use('/api', routes);

// ── 404 ───────────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, error: 'Route not found' });
});

// ── Error handler ─────────────────────────────────────────────────────────
app.use(errorHandler);

module.exports = app;

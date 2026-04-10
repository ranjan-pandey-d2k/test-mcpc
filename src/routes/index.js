const { Router } = require('express');
const health = require('../controllers/health');

const router = Router();

// ── Core ──────────────────────────────────────────────────────────────────
router.get('/health', health.check);

// ── Feature routes are added below by devbot ─────────────────────────────

module.exports = router;

const express = require('express');
const router = express.Router();

const {
  detectAnomaliesController,
  getAnomaliesController,
  getAnomalySummaryController,
  resolveAnomalyController
} = require('../controllers/anomaly.controller');

const authenticate = require('../middlewares/authMiddleware');
const requireRole = require('../middlewares/rbacMiddleware');

// All anomaly management routes are HR-only
router.use(authenticate, requireRole('HR'));

// Anomaly Endpoints
router.post('/detect', detectAnomaliesController);
router.get('/summary', getAnomalySummaryController);
router.get('/', getAnomaliesController);
router.post('/:id/resolve', resolveAnomalyController);

module.exports = router;

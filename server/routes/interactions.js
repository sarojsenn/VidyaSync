const express = require('express');
const {
  getUserActivityHistory,
  logUserInteraction
} = require('../controllers/interactionController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// All routes are protected
router.use(protect);

// Get user activity history
router.get('/history', getUserActivityHistory);

// Log custom user interaction
router.post('/log', logUserInteraction);

module.exports = router;
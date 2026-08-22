const express = require('express');
const router = express.Router();
const { chatController } = require('../controllers/ai.controller');
const authenticate = require('../middlewares/authMiddleware');

// Protected AI Assistant Endpoint
router.post('/chat', authenticate, chatController);

module.exports = router;

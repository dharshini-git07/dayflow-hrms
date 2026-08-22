const aiService = require('../services/ai.service');

/**
 * Controller handling POST /api/ai/chat
 */
const chatController = async (req, res, next) => {
  try {
    const { message } = req.body;
    const result = await aiService.chat(req.user, message);

    return res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  chatController
};

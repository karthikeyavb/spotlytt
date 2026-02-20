const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');

router.get('/', messageController.getConversations);
router.post('/', messageController.createConversation); // Add this
router.get('/:conversationId/messages', messageController.getMessages);
router.post('/:conversationId', messageController.sendMessage);

module.exports = router;

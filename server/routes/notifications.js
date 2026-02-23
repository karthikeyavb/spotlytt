const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');

router.get('/:userId', notificationController.getNotifications);
router.put('/:id/read', notificationController.markAsRead);
router.put('/:userId/read-all', notificationController.markAllAsRead);
router.delete('/:userId/delete-all', notificationController.deleteAllNotifications);
router.delete('/:id', notificationController.deleteNotification);

module.exports = router;

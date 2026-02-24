const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');

// Admin Auth
router.post('/login', adminController.login);

// Admin Analytics
router.get('/analytics/launch', adminController.getLaunchAnalytics);
router.get('/analytics/phase2', adminController.getPhase2Analytics);

// Admin Content Review
router.get('/content', adminController.getAllContent);
router.delete('/content/:id', adminController.deleteContent);
router.post('/content/:id/flag', adminController.flagContent);

module.exports = router;

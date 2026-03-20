const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');

// Admin Auth
router.post('/login', adminController.login);

// --- Admin Authentication Middleware ---
// All routes below this point require a valid admin token
const adminAuth = (req, res, next) => {
    const token = req.headers['x-admin-token'];
    if (!token) {
        return res.status(401).json({ success: false, message: 'Admin authentication required.' });
    }

    // Verify the token matches the admin password (simple token-based auth for MVP)
    const adminPassword = process.env.ADMIN_PASSWORD || 'Spotlytt@qwerty123';
    if (token !== adminPassword) {
        return res.status(403).json({ success: false, message: 'Invalid admin credentials.' });
    }

    next();
};

// Admin Analytics (protected)
router.get('/analytics/launch', adminAuth, adminController.getLaunchAnalytics);
router.get('/analytics/phase2', adminAuth, adminController.getPhase2Analytics);
router.get('/analytics/growth', adminAuth, adminController.getDailyGrowthData);
router.get('/analytics/hourly', adminAuth, adminController.getHourlyActivity);

// Admin Content Review (protected)
router.get('/content', adminAuth, adminController.getAllContent);
router.delete('/content/:id', adminAuth, adminController.deleteContent);
router.post('/content/:id/flag', adminAuth, adminController.flagContent);

module.exports = router;

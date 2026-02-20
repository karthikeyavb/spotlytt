const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
    res.json({ message: 'Debug GET works' });
});

router.delete('/', (req, res) => {
    res.json({ message: 'Debug DELETE works' });
});

module.exports = router;

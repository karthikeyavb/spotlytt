const express = require('express');
const router = express.Router();
const accountController = require('../controllers/accountController');

router.post('/submit-query', accountController.submitQuery);
router.post('/delete-account', accountController.deleteAccount);

module.exports = router;

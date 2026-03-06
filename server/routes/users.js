const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');


console.log("Loading users route...");
router.get('/ping', (req, res) => res.send('pong'));
router.get('/', userController.getAllUsers);
router.get('/username/:username', userController.getProfileByUsername);
router.get('/:id', userController.getProfile);
router.put('/:id', userController.updateProfile);

router.post('/:id/follow', userController.followUser);
router.delete('/:id/follow', userController.unfollowUser);
router.get('/:id/follow-status', userController.getFollowStatus);

router.get('/:id/follow-requests', userController.getFollowRequests);
router.post('/:id/follow-request', userController.respondToFollowRequest);
router.get('/:id/connections', userController.getConnections);


module.exports = router;

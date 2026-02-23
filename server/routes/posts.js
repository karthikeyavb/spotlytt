const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');

// Debug middleware for posts router
router.use((req, res, next) => {
    console.log(`[DEBUG] Posts Router hit: ${req.method} ${req.url}`);
    next();
});
console.log('Posts router loaded');

router.get('/', postController.getAllPosts);
router.get('/user/:userId', postController.getPostsByUser);
router.post('/', postController.createPost);
router.post('/:postId/like', postController.likePost);
router.get('/:postId/comments', postController.getComments);
router.post('/:postId/comments', postController.addComment);

// Increment views
router.post('/:postId/view', postController.incrementViews);

// Delete a post
router.delete('/:postId', postController.deletePost);

module.exports = router;

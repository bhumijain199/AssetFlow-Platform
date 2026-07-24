const express = require('express');
const router = express.Router();
const { addComment, getComments, deleteComment } = require('../controllers/commentController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, addComment);
router.get('/:fileId/:versionNumber', protect, getComments);
router.delete('/:id', protect, deleteComment);

module.exports = router;

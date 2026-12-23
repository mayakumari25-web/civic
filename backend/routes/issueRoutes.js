const express = require('express');
const multer = require('multer');
const path = require('path');
const router = express.Router();

const { protect } = require('../middleware/authMiddleware');
const {
  getIssues,
  createIssue,
  updateIssue,
  deleteIssue,
  toggleUpvote,
  addComment,
} = require('../controllers/issueController');

const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, 'uploads/'),
  filename: (_, file, cb) =>
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`),
});
const upload = multer({ storage });

router.get('/', getIssues);
router.post('/', protect, upload.single('image'), createIssue);
router.patch('/:id', protect, updateIssue);
router.delete('/:id', protect, deleteIssue);
router.post('/:id/upvote', protect, toggleUpvote);
router.post('/:id/comments', protect, addComment);

module.exports = router;
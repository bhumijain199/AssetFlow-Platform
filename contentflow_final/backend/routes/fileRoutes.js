const express = require('express');
const router = express.Router();
const {
  uploadFile,
  getFilesByProject,
  getSignedFileUrl,
  approveVersion,
  deleteAsset,
  deleteVersion
} = require('../controllers/fileController');
const { protect, freelancerOnly, clientOnly } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Upload new file version (freelancer only)
router.post('/upload', protect, freelancerOnly, upload.single('file'), uploadFile);

// Get all assets for a project
router.get('/:projectId', protect, getFilesByProject);

// Get presigned / viewing URL
router.get('/signed-url/:fileId/:versionNumber', protect, getSignedFileUrl);

// Client approves a specific version
router.patch('/:fileId/version/:versionNumber/approve', protect, clientOnly, approveVersion);

// Delete an asset or specific version (freelancer only)
router.delete('/:fileId', protect, freelancerOnly, deleteAsset);
router.delete('/:fileId/version/:versionNumber', protect, freelancerOnly, deleteVersion);

module.exports = router;

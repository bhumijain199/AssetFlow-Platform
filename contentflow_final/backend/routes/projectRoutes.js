const express = require('express');
const router = express.Router();
const {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  getProjectStats
} = require('../controllers/projectController');
const { protect, freelancerOnly } = require('../middleware/authMiddleware');

router.get('/', protect, getProjects);
router.get('/stats/overview', protect, freelancerOnly, getProjectStats);
router.get('/:id', protect, getProjectById);
router.post('/', protect, freelancerOnly, createProject);
router.patch('/:id', protect, freelancerOnly, updateProject);
router.delete('/:id', protect, freelancerOnly, deleteProject);

module.exports = router;

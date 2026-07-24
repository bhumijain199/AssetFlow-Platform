const express = require('express');
const router = express.Router();
const {
  loginUser,
  logoutUser,
  createClient,
  getMe,
  getAllClients,
  updateProfile,
  deleteClient
} = require('../controllers/authController');
const { protect, freelancerOnly } = require('../middleware/authMiddleware');

router.post('/login', loginUser);
router.post('/logout', protect, logoutUser);
router.post('/create-client', protect, freelancerOnly, createClient);
router.get('/me', protect, getMe);
router.get('/clients', protect, freelancerOnly, getAllClients);
router.patch('/profile', protect, updateProfile);
router.delete('/clients/:id', protect, freelancerOnly, deleteClient);

module.exports = router;

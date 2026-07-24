const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Helper function to create JWT token
const createToken = (id) => {
  const jwtSecret = process.env.JWT_SECRET || 'contentflow_jwt_secret_key_2026';
  return jwt.sign({ id }, jwtSecret, {
    expiresIn: '7d'
  });
};

// 1. @route  POST /api/auth/login
// @desc   Login user & issue HTTP-only cookie
// @access Public
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please enter email and password' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    const token = createToken(user._id);

    // Send JWT token in HTTP-only cookie for high security
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    res.status(200).json({
      message: 'Login successful',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 2. @route  POST /api/auth/logout
// @desc   Logout user & clear cookie
// @access Private
const logoutUser = (req, res) => {
  res.cookie('token', '', {
    httpOnly: true,
    expires: new Date(0)
  });
  res.status(200).json({ message: 'Logged out successfully' });
};

// 3. @route  POST /api/auth/create-client
// @desc   Freelancer creates a client user account
// @access Private (Freelancer only)
const createClient = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide name, email, and password' });
    }

    const cleanEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({ email: cleanEmail });
    if (existingUser) {
      return res.status(400).json({ message: 'A user with this email already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const client = await User.create({
      name: name.trim(),
      email: cleanEmail,
      passwordHash,
      role: 'Client'
    });

    res.status(201).json({
      message: 'Client account created successfully',
      client: {
        _id: client._id,
        name: client.name,
        email: client.email,
        role: client.role
      }
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 4. @route  GET /api/auth/me
// @desc   Get current logged-in user profile
// @access Private
const getMe = async (req, res) => {
  res.status(200).json({
    user: {
      _id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role
    }
  });
};

// 5. @route  GET /api/auth/clients
// @desc   Get all clients (Freelancer only)
// @access Private (Freelancer only)
const getAllClients = async (req, res) => {
  try {
    const clients = await User.find({ role: 'Client' }).select('-passwordHash').sort({ createdAt: -1 });
    res.status(200).json(clients);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 6. @route  PATCH /api/auth/profile
// @desc   Update current user profile
// @access Private
const updateProfile = async (req, res) => {
  try {
    const { name, password } = req.body;
    const updates = {};

    if (name) updates.name = name.trim();
    if (password) {
      const salt = await bcrypt.genSalt(10);
      updates.passwordHash = await bcrypt.hash(password, salt);
    }

    const updatedUser = await User.findByIdAndUpdate(req.user._id, updates, { new: true }).select('-passwordHash');

    res.status(200).json({
      message: 'Profile updated successfully',
      user: {
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 7. @route  DELETE /api/auth/clients/:id
// @desc   Delete a client account (Freelancer only)
// @access Private (Freelancer only)
const deleteClient = async (req, res) => {
  try {
    const client = await User.findOneAndDelete({ _id: req.params.id, role: 'Client' });
    if (!client) {
      return res.status(404).json({ message: 'Client not found' });
    }
    res.status(200).json({ message: 'Client account deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  loginUser,
  logoutUser,
  createClient,
  getMe,
  getAllClients,
  updateProfile,
  deleteClient
};

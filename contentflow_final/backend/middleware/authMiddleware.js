const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protect routes - JWT verification
const protect = async (req, res, next) => {
  try {
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({ message: 'Authentication required. Please log in.' });
    }

    const jwtSecret = process.env.JWT_SECRET || 'contentflow_jwt_secret_key_2026';
    const decoded = jwt.verify(token, jwtSecret);

    const user = await User.findById(decoded.id).select('-passwordHash');

    if (!user) {
      return res.status(401).json({ message: 'User account not found' });
    }

    req.user = user;
    next();

  } catch (error) {
    return res.status(401).json({ message: 'Session expired or invalid token' });
  }
};

// Freelancer role check
const freelancerOnly = (req, res, next) => {
  if (req.user && req.user.role === 'Freelancer') {
    next();
  } else {
    return res.status(403).json({ message: 'Access denied. Freelancer privilege required.' });
  }
};

// Client role check
const clientOnly = (req, res, next) => {
  if (req.user && req.user.role === 'Client') {
    next();
  } else {
    return res.status(403).json({ message: 'Access denied. Client privilege required.' });
  }
};

module.exports = { protect, freelancerOnly, clientOnly };

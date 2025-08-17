const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authMiddleware = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret_key');
    const user = await User.findById(decoded.userId).select('-password');

    if (!user) {
      return res.status(401).json({ error: 'Token is not valid. User not found.' });
    }

    req.userId = user._id.toString();
    req.user = user;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Invalid token.' });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired.' });
    }
    
    res.status(401).json({ error: 'Token is not valid.' });
  }
};

const hostMiddleware = async (req, res, next) => {
  try {
    if (!req.user || !req.user.isHost) {
      return res.status(403).json({ error: 'Access denied. Host privileges required.' });
    }
    next();
  } catch (error) {
    console.error('Host middleware error:', error);
    res.status(500).json({ error: 'Server error in host middleware.' });
  }
};

module.exports = {
  authMiddleware,
  hostMiddleware
};
const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const {
  registerUser,
  loginUser,
  getMe,
  getUsers,
  toggleUserActive,
  deleteUser,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

// Configure brute-force request rate limiter
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 registration or login requests
  message: { message: 'Too many auth requests from this IP. Please try again after 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/register', authLimiter, registerUser);
router.post('/login', authLimiter, loginUser);
router.get('/me', protect, getMe);
router.get('/users', protect, getUsers);
router.put('/users/:id/toggle', protect, toggleUserActive);
router.delete('/users/:id', protect, deleteUser);

module.exports = router;

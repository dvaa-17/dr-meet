/**
 * Global Auth Routes
 * Provides unified login/register/profile endpoints for all portals.
 */

const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { register, login, getProfile, checkUser, updateProfilePic, updateProfile } = require('../controllers/authController');
const { authenticate } = require('../global/middlewares/authMiddleware');
const { validateBody } = require('../global/middlewares/validationMiddleware');

// High-fidelity multer configuration for authorized medical identity management
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Synchronize archival pulse with absolute medical path
    cb(null, path.join(__dirname, '../public/uploads/profile_pics'));
  },
  filename: (req, file, cb) => {
    // Synchronize filename with authorized user ID pulse
    const userId = req.user.id;
    cb(null, `${userId}.jpg`);
  }
});

const upload = multer({ storage: storage });

// GET /api/auth/check-user — Check if user exists by phone
router.get('/check-user', checkUser);

// POST /api/auth/register — Register a new user
router.post('/register', validateBody(['name', 'phone', 'password', 'role', 'sex']), register);

// POST /api/auth/login — Login (all portals)
router.post('/login', validateBody(['phone', 'security_pin']), login);

// GET /api/auth/me — Get current user profile (requires auth)
router.get('/me', authenticate, getProfile);

// PUT /api/auth/me — Update current user profile (requires auth)
router.put('/me', authenticate, updateProfile);

// POST /api/auth/profile-picture — Upload profile picture (requires auth)
router.post('/profile-picture', authenticate, upload.single('image'), updateProfilePic);

module.exports = router;

module.exports = router;

/**
 * Auth Controller (Global)
 * Handles user registration and login for all portals.
 * Generates JWT tokens with role-based claims.
 */

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const UserModel = require('../models/userModel');
const { sendSuccess, sendError } = require('../global/utils/responseHandler');
const { STATUS_CODES, VALID_ROLES, TOKEN_EXPIRY } = require('../global/utils/constants');
const { pool } = require('../config/db');
const { sanitizeUser } = require('../global/utils/helpers');

/**
 * Register a new user.
 * POST /api/auth/register
 * Body: { name, email, password, role, sex, age? }
 */
const register = async (req, res, next) => {
  try {
    const { name, phone, email, password, role, sex, age } = req.body;

    if (!phone) {
      return sendError(res, STATUS_CODES.BAD_REQUEST, 'Phone number is required.');
    }

    // Validate role
    if (!VALID_ROLES.includes(role)) {
      return sendError(
        res,
        STATUS_CODES.BAD_REQUEST,
        `Invalid role. Must be one of: ${VALID_ROLES.join(', ')}`
      );
    }

    // Validate sex
    const validSex = ['male', 'female', 'other'];
    if (!validSex.includes(sex)) {
      return sendError(
        res,
        STATUS_CODES.BAD_REQUEST,
        `Invalid sex. Must be one of: ${validSex.join(', ')}`
      );
    }

    // Check if user already exists
    const existingUser = await UserModel.findByPhone(phone);
    if (existingUser) {
      return sendError(res, STATUS_CODES.CONFLICT, 'User with this phone number already exists.');
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const result = await UserModel.create({
      name,
      phone,
      email,
      password: hashedPassword,
      role,
      sex,
      age,
    });

    // Fetch created user and sanitize
    const newUser = await UserModel.findById(result.insertId);

    return sendSuccess(res, STATUS_CODES.CREATED, 'User registered successfully.', {
      user: sanitizeUser(newUser),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Login a user (reusable across all portals).
 * POST /api/auth/login
 * Body: { email, password }
 */
const login = async (req, res, next) => {
  try {
    const { phone, security_pin, email, role: requestedRole } = req.body;
    const pin = security_pin; // Map security_pin for use
    const identifier = phone || email;

    // Find user by phone OR email
    let user = null;
    if (phone) {
      user = await UserModel.findByPhone(phone);
    } else if (email) {
      user = await UserModel.findByEmail(email);
    }

    if (!user) {
      return sendError(res, STATUS_CODES.UNAUTHORIZED, 'user does not exists');
    }

    // Role-based authorization sync
    if (requestedRole && user.role !== requestedRole) {
      return sendError(res, STATUS_CODES.UNAUTHORIZED, `Unauthorized: Access restricted to ${requestedRole} only.`);
    }

    // Check if user is deleted
    if (user.is_deleted) {
      return sendError(res, STATUS_CODES.UNAUTHORIZED, 'user has been deleted');
    }

    // Compare PIN directly for clinical registry
    const isMatch = pin === user.security_pin || (await bcrypt.compare(pin, user.password));
    if (!isMatch) {
      return sendError(res, STATUS_CODES.UNAUTHORIZED, 'wrong credentials');
    }

    // Generate JWT token with user info
    const tokenPayload = {
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    };

    const token = jwt.sign(tokenPayload, process.env.JWT_SECRET, {
      expiresIn: TOKEN_EXPIRY,
    });

    // High-fidelity archival pulse: Update last login
    await UserModel.updateLastLogin(user.id);
    
    // Refresh user object to include the updated last_login field for the response
    const updatedUser = await UserModel.findById(user.id);

    return sendSuccess(res, STATUS_CODES.OK, 'Login successful.', {
      token,
      user: sanitizeUser(updatedUser),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get the currently authenticated user's profile.
 * GET /api/auth/me
 * Requires: Bearer token
 */
const getProfile = async (req, res, next) => {
  try {
    const user = await UserModel.findById(req.user.id);
    if (!user) {
      return sendError(res, STATUS_CODES.NOT_FOUND, 'User not found.');
    }
    return sendSuccess(res, STATUS_CODES.OK, 'Profile fetched successfully.', {
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Check if user exists by phone.
 * GET /api/auth/check-user?phone=...
 */
const checkUser = async (req, res, next) => {
  try {
    const { phone, email, name } = req.query;
    
    if (phone) {
      const user = await UserModel.findByPhone(phone);
      if (user) {
        return sendSuccess(res, STATUS_CODES.OK, 'Status checked.', {
          exists: true,
          role: user.role,
          message: 'phone number already exists'
        });
      }
    }

    if (email) {
      const user = await UserModel.findByEmail(email);
      if (user) {
        return sendSuccess(res, STATUS_CODES.OK, 'Status checked.', {
          exists: true,
          role: user.role,
          message: 'email already exists'
        });
      }
    }

    return sendSuccess(res, STATUS_CODES.OK, 'Status checked.', {
      exists: false,
      message: 'Identity available for clinical archival'
    });
  } catch (error) {
    next(error);
  }
};


const updateProfilePic = async (req, res, next) => {
  try {
    if (!req.file) {
      console.log('❌ Multer failed to capture clinical file pulse');
      return sendError(res, STATUS_CODES.BAD_REQUEST, 'No file detected.');
    }

    console.log(`✅ Identity picture archived: ${req.file.path}`);

    // Update authorized identity in database
    const profilePicUrl = `http://localhost:5000/uploads/profile_pics/${req.user.id}.jpg?t=${Date.now()}`;
    await UserModel.updateById(req.user.id, { profile_pic: profilePicUrl });
    
    return sendSuccess(res, STATUS_CODES.OK, 'Identity picture synchronized successfully.', {
      profile_pic: profilePicUrl
    });
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const { id } = req.user;
    const { name, email, age, sex, dob, state, city, address, designation, profile_pic, status } = req.body;
    
    // Explicitly allow null to be passed for deletion
    const updates = { name, email, age, sex, dob, state, city, address, designation, profile_pic, status };
    
    // Filter out undefined values but KEEP null values (for deletion)
    Object.keys(updates).forEach(key => updates[key] === undefined && delete updates[key]);
    
    // Safety check to prevent invalid SQL generation in Model
    if (Object.keys(updates).length === 0) {
      const user = await UserModel.findById(id);
      return sendSuccess(res, STATUS_CODES.OK, 'No changes detected.', {
        user: sanitizeUser(user)
      });
    }

    await UserModel.updateById(id, updates);
    const updatedUser = await UserModel.findById(id);
    
    return sendSuccess(res, STATUS_CODES.OK, 'Profile synchronized successfully.', {
      user: sanitizeUser(updatedUser)
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getProfile, checkUser, updateProfilePic, updateProfile };

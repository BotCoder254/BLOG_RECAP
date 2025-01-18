const express = require('express');
const { check } = require('express-validator');
const passport = require('passport');
const authController = require('../controllers/auth.controller');

const router = express.Router();

// Register validation
const registerValidation = [
  check('username', 'Username is required').not().isEmpty(),
  check('username', 'Username must be at least 3 characters').isLength({ min: 3 }),
  check('email', 'Please include a valid email').isEmail(),
  check('password', 'Password must be at least 6 characters').isLength({ min: 6 }),
];

// Login validation
const loginValidation = [
  check('email', 'Please include a valid email').isEmail(),
  check('password', 'Password is required').exists(),
];

// Routes
router.post('/register', registerValidation, authController.register);
router.post('/login', loginValidation, authController.login);
router.get(
  '/me',
  passport.authenticate('jwt', { session: false }),
  authController.getCurrentUser
);

module.exports = router; 
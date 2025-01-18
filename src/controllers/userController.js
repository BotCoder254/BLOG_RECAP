const User = require('../models/User');
const Blog = require('../models/Blog');
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');

// Generate JWT token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN
    });
};

// @desc    Register user
// @route   POST /api/users/register
// @access  Public
exports.registerUser = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        // Check if user exists
        const userExists = await User.findOne({ $or: [{ email }, { username }] });
        if (userExists) {
            return res.status(400).json({
                message: 'User already exists with this email or username'
            });
        }

        // Create user
        const user = await User.create({
            username,
            email,
            password
        });

        // Generate token
        const token = generateToken(user._id);

        res.status(201).json({
            message: 'User registered successfully',
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                profileImage: user.profileImage,
                role: user.role
            }
        });
    } catch (error) {
        res.status(500).json({
            message: 'Error registering user',
            error: error.message
        });
    }
};

// @desc    Login user
// @route   POST /api/users/login
// @access  Public
exports.loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find user
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Check password
        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Generate token
        const token = generateToken(user._id);

        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                profileImage: user.profileImage,
                role: user.role
            }
        });
    } catch (error) {
        res.status(500).json({
            message: 'Error logging in',
            error: error.message
        });
    }
};

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
exports.getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json(user);
    } catch (error) {
        res.status(500).json({
            message: 'Error getting user profile',
            error: error.message
        });
    }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
exports.updateProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Update basic info
        if (req.body.username) {
            // Check if username is taken
            const usernameExists = await User.findOne({ 
                username: req.body.username,
                _id: { $ne: user._id }
            });
            if (usernameExists) {
                return res.status(400).json({ message: 'Username already taken' });
            }
            user.username = req.body.username;
        }

        if (req.body.email) {
            // Check if email is taken
            const emailExists = await User.findOne({ 
                email: req.body.email,
                _id: { $ne: user._id }
            });
            if (emailExists) {
                return res.status(400).json({ message: 'Email already taken' });
            }
            user.email = req.body.email;
        }

        // Update profile image
        if (req.file) {
            // Delete old profile image if exists
            if (user.profileImage) {
                const oldImagePath = path.join(__dirname, '../../', user.profileImage);
                fs.unlink(oldImagePath, (err) => {
                    if (err) console.error('Error deleting old profile image:', err);
                });
            }
            user.profileImage = `/uploads/profiles/${req.file.filename}`;
        }

        await user.save();

        const userResponse = user.toObject();
        delete userResponse.password;

        res.json({
            message: 'Profile updated successfully',
            user: userResponse
        });
    } catch (error) {
        res.status(500).json({
            message: 'Error updating profile',
            error: error.message
        });
    }
};

// @desc    Change password
// @route   PUT /api/users/change-password
// @access  Private
exports.changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Validate current password
        const isMatch = await user.matchPassword(currentPassword);
        if (!isMatch) {
            return res.status(400).json({ message: 'Current password is incorrect' });
        }

        // Update password
        user.password = newPassword;
        await user.save();

        res.json({ message: 'Password updated successfully' });
    } catch (error) {
        res.status(500).json({
            message: 'Error changing password',
            error: error.message
        });
    }
};

// @desc    Delete user account
// @route   DELETE /api/users/delete-account
// @access  Private
exports.deleteAccount = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Delete user's blogs
        await Blog.deleteMany({ author: user._id });

        // Delete profile image if exists
        if (user.profileImage) {
            const imagePath = path.join(__dirname, '../../', user.profileImage);
            fs.unlink(imagePath, (err) => {
                if (err) console.error('Error deleting profile image:', err);
            });
        }

        // Delete user
        await User.findByIdAndDelete(user._id);

        res.json({ message: 'Account deleted successfully' });
    } catch (error) {
        res.status(500).json({
            message: 'Error deleting account',
            error: error.message
        });
    }
}; 
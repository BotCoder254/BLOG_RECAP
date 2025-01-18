const express = require('express');
const { check } = require('express-validator');
const passport = require('passport');
const blogController = require('../controllers/blog.controller');
const upload = require('../middleware/upload.middleware');

const router = express.Router();

// Middleware for protected routes
const auth = passport.authenticate('jwt', { session: false });

// Validation middleware
const blogValidation = [
    check('title')
        .trim()
        .isLength({ min: 3, max: 200 })
        .withMessage('Title must be between 3 and 200 characters'),
    check('content')
        .trim()
        .isLength({ min: 10 })
        .withMessage('Content must be at least 10 characters long'),
    check('tags')
        .optional()
        .isString()
        .withMessage('Tags must be a comma-separated string')
];

// Routes
router.post(
    '/',
    auth,
    upload.single('image'),
    blogValidation,
    blogController.createBlog
);

router.get('/', blogController.getBlogs);
router.get('/user', auth, blogController.getUserBlogs);
router.get('/:id', blogController.getBlogById);

router.put(
    '/:id',
    auth,
    upload.single('image'),
    blogValidation,
    blogController.updateBlog
);

router.delete('/:id', auth, blogController.deleteBlog);

module.exports = router; 
const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Blog = require('../models/Blog');
const { protect } = require('../middleware/authMiddleware');

// Configure multer for blog image uploads
const storage = multer.diskStorage({
    destination: function(req, file, cb) {
        const dir = 'uploads/blogs';
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        cb(null, dir);
    },
    filename: function(req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: function(req, file, cb) {
        const filetypes = /jpeg|jpg|png/;
        const mimetype = filetypes.test(file.mimetype);
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        
        if (mimetype && extname) {
            return cb(null, true);
        }
        cb(new Error('Only .png, .jpg and .jpeg format allowed!'));
    }
});

// Create blog
router.post('/', protect, upload.single('image'), async (req, res) => {
    try {
        const blog = await Blog.create({
            title: req.body.title,
            content: req.body.content,
            imageUrl: req.file ? `/uploads/blogs/${req.file.filename}` : null,
            author: req.user.id,
            tags: req.body.tags ? req.body.tags.split(',').map(tag => tag.trim()) : []
        });

        res.status(201).json({
            message: 'Blog created successfully',
            blog
        });
    } catch (error) {
        res.status(500).json({
            message: 'Error creating blog',
            error: error.message
        });
    }
});

// Get all blogs
router.get('/', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const blogs = await Blog.find()
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Blog.countDocuments();

        res.json({
            blogs,
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            totalBlogs: total
        });
    } catch (error) {
        res.status(500).json({
            message: 'Error fetching blogs',
            error: error.message
        });
    }
});

// Get single blog
router.get('/:id', async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);
        if (!blog) {
            return res.status(404).json({ message: 'Blog not found' });
        }
        res.json(blog);
    } catch (error) {
        res.status(500).json({
            message: 'Error fetching blog',
            error: error.message
        });
    }
});

// Update blog
router.put('/:id', protect, upload.single('image'), async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);
        
        if (!blog) {
            return res.status(404).json({ message: 'Blog not found' });
        }

        // Check if user owns the blog
        if (blog.author.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized to update this blog' });
        }

        // Delete old image if new one is uploaded
        if (req.file && blog.imageUrl) {
            const oldImagePath = path.join(__dirname, '../../', blog.imageUrl);
            fs.unlink(oldImagePath, (err) => {
                if (err) console.error('Error deleting old image:', err);
            });
        }

        // Update fields
        const updatedBlog = await Blog.findByIdAndUpdate(
            req.params.id,
            {
                title: req.body.title || blog.title,
                content: req.body.content || blog.content,
                tags: req.body.tags ? req.body.tags.split(',').map(tag => tag.trim()) : blog.tags,
                imageUrl: req.file ? `/uploads/blogs/${req.file.filename}` : blog.imageUrl
            },
            { new: true }
        );

        res.json({
            message: 'Blog updated successfully',
            blog: updatedBlog
        });
    } catch (error) {
        res.status(500).json({
            message: 'Error updating blog',
            error: error.message
        });
    }
});

// Delete blog
router.delete('/:id', protect, async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);
        
        if (!blog) {
            return res.status(404).json({ message: 'Blog not found' });
        }

        // Check if user owns the blog
        if (blog.author.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized to delete this blog' });
        }

        // Delete blog image if exists
        if (blog.imageUrl) {
            const imagePath = path.join(__dirname, '../../', blog.imageUrl);
            fs.unlink(imagePath, (err) => {
                if (err) console.error('Error deleting blog image:', err);
            });
        }

        // Delete the blog
        await Blog.findByIdAndDelete(req.params.id);

        res.json({ message: 'Blog deleted successfully' });
    } catch (error) {
        res.status(500).json({
            message: 'Error deleting blog',
            error: error.message
        });
    }
});

// Get user's blogs
router.get('/user/blogs', protect, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const blogs = await Blog.find({ author: req.user.id })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Blog.countDocuments({ author: req.user.id });

        res.json({
            blogs,
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            totalBlogs: total
        });
    } catch (error) {
        res.status(500).json({
            message: 'Error fetching user blogs',
            error: error.message
        });
    }
});

module.exports = router; 
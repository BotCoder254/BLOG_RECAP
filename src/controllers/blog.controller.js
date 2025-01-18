const Blog = require('../models/blog.model');

// Create a new blog post
exports.createBlog = async (req, res) => {
    try {
        // Check if image was uploaded
        if (!req.file) {
            return res.status(400).json({ message: 'Please upload an image' });
        }

        // Create new blog with image URL
        const blog = new Blog({
            title: req.body.title,
            content: req.body.content,
            imageUrl: `/uploads/${req.file.filename}`, // URL to access the image
            author: req.user.id, // From auth middleware
            tags: req.body.tags ? req.body.tags.split(',').map(tag => tag.trim()) : []
        });

        await blog.save();

        // Populate author details
        await blog.populate('author', 'username email');

        res.status(201).json({
            message: 'Blog created successfully',
            blog
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error creating blog post' });
    }
};

// Get all blogs with pagination
exports.getBlogs = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const blogs = await Blog.find()
            .populate('author', 'username email')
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
        console.error(error);
        res.status(500).json({ message: 'Error fetching blogs' });
    }
};

// Get single blog by ID
exports.getBlogById = async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id)
            .populate('author', 'username email');

        if (!blog) {
            return res.status(404).json({ message: 'Blog not found' });
        }

        res.json(blog);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error fetching blog' });
    }
};

// Update blog
exports.updateBlog = async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);

        if (!blog) {
            return res.status(404).json({ message: 'Blog not found' });
        }

        // Check if user is the author
        if (blog.author.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized to update this blog' });
        }

        // Update fields
        blog.title = req.body.title || blog.title;
        blog.content = req.body.content || blog.content;
        if (req.body.tags) {
            blog.tags = req.body.tags.split(',').map(tag => tag.trim());
        }
        
        // Update image if new one is uploaded
        if (req.file) {
            blog.imageUrl = `/uploads/${req.file.filename}`;
        }

        await blog.save();
        await blog.populate('author', 'username email');

        res.json({
            message: 'Blog updated successfully',
            blog
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error updating blog' });
    }
};

// Delete blog
exports.deleteBlog = async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);

        if (!blog) {
            return res.status(404).json({ message: 'Blog not found' });
        }

        // Check if user is the author
        if (blog.author.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized to delete this blog' });
        }

        await blog.deleteOne();

        res.json({ message: 'Blog deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error deleting blog' });
    }
};

// Get user's blogs
exports.getUserBlogs = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const blogs = await Blog.find({ author: req.user.id })
            .populate('author', 'username email')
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
        console.error(error);
        res.status(500).json({ message: 'Error fetching user blogs' });
    }
}; 
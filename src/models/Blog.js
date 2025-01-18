const mongoose = require('mongoose');

const blogSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Title is required'],
        trim: true,
        minlength: [3, 'Title must be at least 3 characters long'],
        maxlength: [100, 'Title cannot be more than 100 characters']
    },
    content: {
        type: String,
        required: [true, 'Content is required'],
        minlength: [10, 'Content must be at least 10 characters long']
    },
    imageUrl: {
        type: String,
        required: [true, 'Image is required']
    },
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    tags: [{
        type: String,
        trim: true
    }],
    likes: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

// Add index for better search performance
blogSchema.index({ title: 'text', content: 'text', tags: 'text' });

// Populate author details when querying blogs
blogSchema.pre(/^find/, function(next) {
    this.populate({
        path: 'author',
        select: 'username email profileImage'
    });
    next();
});

module.exports = mongoose.model('Blog', blogSchema); 
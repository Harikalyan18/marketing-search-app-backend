const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    content: {
        type: String,
        required: true
    },
    category: {
        type: String,
        required: true,
        enum: ['strategy', 'guidelines', 'planning', 'analytics', 'research']
    },
    team: {
        type: String,
        required: true,
        enum: ['brand', 'social', 'product', 'growth', 'content', 'all']
    },
    fileType: {
        type: String,
        required: true,
        enum: ['pdf', 'doc', 'sheet', 'presentation', 'image']
    },
    lastModified: {
        type: Date,
        default: Date.now
    },
    tags: [String],
    url: {
        type: String,
        required: false
    }
}, {
    timestamps: true
});

// Text index for search
documentSchema.index({
    title: 'text',
    content: 'text',
    tags: 'text'
});

module.exports = mongoose.model('Document', documentSchema);
const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    category: {
        type: String,
        enum: ['Physics', 'Biology', 'Chemistry'],
        required: true
    },
    modelUrl: {
        type: String,
        required: true
    }
}, { timestamps: true });

module.exports = mongoose.model('Course', courseSchema);

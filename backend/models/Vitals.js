const mongoose = require('mongoose');

const vitalsSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    type: {
        type: String,
        enum: ['Blood Pressure', 'Blood Sugar', 'Weight', 'Heart Rate'],
        required: true
    },
    value: {
        type: mongoose.Schema.Types.Mixed,
        required: true
    },
    unit: {
        type: String,
        required: true
    },
    date: {
        type: Date,
        default: Date.now
    },
    notes: {
        type: String
    }
});

module.exports = mongoose.model('Vitals', vitalsSchema);

const mongoose = require('mongoose');

const medicationSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    name: {
        type: String,
        required: true,
    },
    dosage: {
        type: String,
        required: true,
    },
    frequency: {
        type: String,
        required: true, // e.g., "Daily", "Twice a day", "Every 8 hours"
    },
    time: {
        type: String, // e.g., "08:00", "20:00"
    },
    startDate: {
        type: Date,
        default: Date.now,
    },
    notes: {
        type: String,
    },
    notificationsEnabled: {
        type: Boolean,
        default: true,
    },
    safetyAlerts: [{
        severity: String, // 'high', 'medium', 'low'
        message: String,
        conflictingWith: String
    }],
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model('Medication', medicationSchema);

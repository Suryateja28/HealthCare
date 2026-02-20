const mongoose = require('mongoose');

const medicationLogSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    medication: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Medication',
        required: true,
    },
    date: {
        type: Date,
        default: Date.now,
    },
    status: {
        type: String,
        enum: ['taken', 'missed'],
        default: 'taken',
    }
});

// Create index for quick lookup of today's logs
medicationLogSchema.index({ user: 1, medication: 1, date: 1 });

module.exports = mongoose.model('MedicationLog', medicationLogSchema);

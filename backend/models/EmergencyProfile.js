const mongoose = require('mongoose');

const emergencyProfileSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    bloodType: {
        type: String,
        enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
        required: true
    },
    allergies: [{
        type: String
    }],
    chronicConditions: [{
        type: String
    }],
    currentMedications: [{
        type: String
    }],
    emergencyContacts: [{
        name: { type: String, required: true },
        relation: { type: String, required: true },
        phone: { type: String, required: true }
    }],
    notes: {
        type: String
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('EmergencyProfile', emergencyProfileSchema);

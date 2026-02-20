const mongoose = require('mongoose');

const labResultSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    testName: {
        type: String,
        required: true, // e.g., "Blood Glucose", "LDL Cholesterol", "Hemoglobin"
    },
    value: {
        type: Number,
        required: true,
    },
    unit: {
        type: String,
        required: true, // e.g., "mg/dL", "mmol/L", "g/dL"
    },
    referenceRange: {
        type: String, // e.g., "70-99", "< 100"
    },
    category: {
        type: String, // e.g., "Diabetes", "Lipids", "Hematology"
        default: 'General'
    },
    date: {
        type: Date,
        default: Date.now,
    },
    notes: {
        type: String,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model('LabResult', labResultSchema);

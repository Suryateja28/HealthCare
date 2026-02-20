const mongoose = require('mongoose');

const symptomSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    symptomName: {
        type: String,
        required: true
    },
    severity: {
        type: Number,
        min: 1,
        max: 10,
        required: true
    },
    notes: {
        type: String
    },
    triggers: [{
        type: String
    }],
    date: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Symptom', symptomSchema);

const express = require('express');
const router = express.Router();
const Symptom = require('../models/Symptom');
const auth = require('../middleware/authMiddleware');

// @route   POST api/symptoms
// @desc    Log a new symptom
// @access  Private
router.post('/', auth, async (req, res) => {
    try {
        const { symptomName, severity, notes, triggers, date } = req.body;

        const newSymptom = new Symptom({
            user: req.user.id,
            symptomName,
            severity,
            notes,
            triggers,
            date: date || Date.now()
        });

        const symptom = await newSymptom.save();
        res.json(symptom);
    } catch (err) {
        console.error('Symptom Save Error:', err);
        res.status(500).json({ message: 'Server error: ' + err.message });
    }
});

// @route   GET api/symptoms
// @desc    Get user's symptom history
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        const symptoms = await Symptom.find({ user: req.user.id }).sort({ date: -1 });
        res.json(symptoms);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   DELETE api/symptoms/:id
// @desc    Delete a symptom log
// @access  Private
router.delete('/:id', auth, async (req, res) => {
    try {
        const symptom = await Symptom.findById(req.params.id);

        if (!symptom) {
            return res.status(404).json({ message: 'Symptom log not found' });
        }

        if (symptom.user.toString() !== req.user.id) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        await symptom.deleteOne();
        res.json({ message: 'Symptom log removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;

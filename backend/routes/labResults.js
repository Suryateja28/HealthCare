const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const LabResult = require('../models/LabResult');

// @route   GET api/lab-results
// @desc    Get all lab results for the logged-in user
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        const results = await LabResult.find({ user: req.user.id }).sort({ date: -1 });
        res.json(results);
    } catch (err) {
        console.error('Lab Results Fetch Error:', err);
        res.status(500).json({ message: 'Error fetching lab results' });
    }
});

// @route   POST api/lab-results
// @desc    Add a new lab result
// @access  Private
router.post('/', auth, async (req, res) => {
    try {
        const { testName, value, unit, referenceRange, category, date, notes } = req.body;

        const newResult = new LabResult({
            user: req.user.id,
            testName,
            value,
            unit,
            referenceRange,
            category,
            date: date || Date.now(),
            notes
        });

        const result = await newResult.save();
        res.status(201).json(result);
    } catch (err) {
        console.error('Lab Result Save Error:', err);
        res.status(500).json({ message: 'Error saving lab result' });
    }
});

// @route   DELETE api/lab-results/:id
// @desc    Delete a lab result
// @access  Private
router.delete('/:id', auth, async (req, res) => {
    try {
        const result = await LabResult.findById(req.params.id);
        if (!result) return res.status(404).json({ message: 'Result not found' });
        if (result.user.toString() !== req.user.id) return res.status(401).json({ message: 'Not authorized' });

        await LabResult.findByIdAndDelete(req.params.id);
        res.json({ message: 'Result removed' });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;

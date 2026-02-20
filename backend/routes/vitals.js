const express = require('express');
const router = express.Router();
const Vitals = require('../models/Vitals');
const auth = require('../middleware/authMiddleware');

// @route   POST api/vitals
// @desc    Add a new vitals reading
// @access  Private
router.post('/', auth, async (req, res) => {
    try {
        const { type, value, unit, notes, date } = req.body;

        const newVitals = new Vitals({
            user: req.user.id,
            type,
            value,
            unit,
            notes,
            date: date || Date.now()
        });

        const vitals = await newVitals.save();
        res.json(vitals);
    } catch (err) {
        console.error('Vitals Save Error:', err);
        res.status(500).json({ message: 'Server error: ' + err.message });
    }
});

// @route   GET api/vitals
// @desc    Get all vitals for a user
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        const vitals = await Vitals.find({ user: req.user.id }).sort({ date: -1 });
        res.json(vitals);
    } catch (err) {
        console.error('Vitals Fetch Error:', err);
        res.status(500).json({ message: 'Server error: ' + err.message });
    }
});

// @route   DELETE api/vitals/:id
// @desc    Delete a vitals reading
// @access  Private
router.delete('/:id', auth, async (req, res) => {
    try {
        const vitals = await Vitals.findById(req.params.id);

        if (!vitals) {
            return res.status(404).json({ msg: 'Vitals reading not found' });
        }

        // Check user
        if (vitals.user.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'User not authorized' });
        }

        await vitals.deleteOne();
        res.json({ msg: 'Vitals reading removed' });
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Vitals reading not found' });
        }
        res.status(500).send('Server Error');
    }
});

module.exports = router;

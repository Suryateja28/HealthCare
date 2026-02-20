const express = require('express');
const router = express.Router();
const EmergencyProfile = require('../models/EmergencyProfile');
const auth = require('../middleware/authMiddleware');

// @route   GET api/emergency
// @desc    Get user's emergency profile
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        const profile = await EmergencyProfile.findOne({ user: req.user.id });
        res.json(profile);
    } catch (err) {
        console.error('Emergency Fetch Error:', err);
        res.status(500).json({ message: 'Server Error' });
    }
});

// @route   POST api/emergency
// @desc    Create or update emergency profile
// @access  Private
router.post('/', auth, async (req, res) => {
    try {
        const { bloodType, allergies, chronicConditions, currentMedications, emergencyContacts, notes } = req.body;

        const profileFields = {
            user: req.user.id,
            bloodType,
            allergies,
            chronicConditions,
            currentMedications,
            emergencyContacts,
            notes,
            updatedAt: Date.now()
        };

        let profile = await EmergencyProfile.findOne({ user: req.user.id });

        if (profile) {
            profile = await EmergencyProfile.findOneAndUpdate(
                { user: req.user.id },
                { $set: profileFields },
                { new: true }
            );
            return res.json(profile);
        }

        profile = new EmergencyProfile(profileFields);
        await profile.save();
        res.json(profile);
    } catch (err) {
        console.error('Emergency Save Error:', err);
        res.status(500).json({ message: 'Server Error' });
    }
});

module.exports = router;

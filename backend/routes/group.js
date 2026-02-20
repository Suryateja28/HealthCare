const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const Group = require('../models/Group');

// @route   GET api/groups
// @desc    Get all health groups
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        let groups = await Group.find().sort({ createdAt: -1 });

        // If no groups exist, seed some initial ones
        if (groups.length === 0) {
            const seedGroups = [
                {
                    name: 'Glucose Warriors',
                    description: 'A support group for managing blood sugar and sharing low-glycemic recipes.',
                    category: 'Diabetes'
                },
                {
                    name: 'Steady Hearts',
                    description: 'Focused on blood pressure management and stress reduction techniques.',
                    category: 'Cardiac'
                },
                {
                    name: 'Mindful Walkers',
                    description: 'Connecting for mental clarity and moderate physical activity.',
                    category: 'Wellness'
                },
                {
                    name: 'Iron Lungs',
                    description: 'Support and exercises for respiratory health and endurance.',
                    category: 'Respiratory'
                }
            ];
            await Group.insertMany(seedGroups);
            groups = await Group.find().sort({ createdAt: -1 });
        }

        res.json(groups);
    } catch (err) {
        console.error('Groups Fetch Error:', err);
        res.status(500).json({ message: 'Error fetching groups' });
    }
});

// @route   POST api/groups/:id/join
// @desc    Join a health group
// @access  Private
router.post('/:id/join', auth, async (req, res) => {
    try {
        const group = await Group.findById(req.params.id);
        if (!group) return res.status(404).json({ message: 'Group not found' });

        // Check if user is already a member
        if (group.members.includes(req.user.id)) {
            return res.status(400).json({ message: 'Already a member' });
        }

        group.members.push(req.user.id);
        await group.save();
        res.json({ message: 'Joined successfully', group });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;

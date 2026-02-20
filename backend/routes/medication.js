const express = require('express');
const Medication = require('../models/Medication');
const MedicationLog = require('../models/MedicationLog');
const authMiddleware = require('../middleware/authMiddleware');
const { checkInteractions } = require('../utils/drugSafety');

const router = express.Router();

// Get all medications for the logged-in user
router.get('/', authMiddleware, async (req, res) => {
    try {
        const medications = await Medication.find({ user: req.user.id });
        res.json(medications);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Add a new medication
router.post('/', authMiddleware, async (req, res) => {
    const { name, dosage, frequency, time, notes, notificationsEnabled } = req.body;

    try {
        const existingMeds = await Medication.find({ user: req.user.id });
        const alerts = checkInteractions(existingMeds, name);

        const medication = new Medication({
            user: req.user.id,
            name,
            dosage,
            frequency,
            time,
            notes,
            notificationsEnabled: notificationsEnabled !== undefined ? notificationsEnabled : true,
            safetyAlerts: alerts
        });
        await medication.save();
        res.status(201).json(medication);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Update a medication
router.put('/:id', authMiddleware, async (req, res) => {
    const { name, dosage, frequency, time, notes, notificationsEnabled } = req.body;

    try {
        let medication = await Medication.findById(req.params.id);

        if (!medication) {
            return res.status(404).json({ message: 'Medication not found' });
        }

        if (medication.user.toString() !== req.user.id) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        const otherMeds = await Medication.find({
            user: req.user.id,
            _id: { $ne: req.params.id }
        });
        const alerts = checkInteractions(otherMeds, name);

        medication = await Medication.findByIdAndUpdate(
            req.params.id,
            {
                name, dosage, frequency, time, notes,
                notificationsEnabled: notificationsEnabled !== undefined ? notificationsEnabled : true,
                safetyAlerts: alerts
            },
            { new: true }
        );

        res.json(medication);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Delete a medication
router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        const medication = await Medication.findById(req.params.id);

        if (!medication) {
            return res.status(404).json({ message: 'Medication not found' });
        }

        // Check user ownership
        if (medication.user.toString() !== req.user.id) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        await Medication.findByIdAndDelete(req.params.id);
        res.json({ message: 'Medication removed' });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   POST api/medications/:id/take
// @desc    Mark medication as taken for today
// @access  Private
router.post('/:id/take', authMiddleware, async (req, res) => {
    try {
        const medication = await Medication.findById(req.params.id);
        if (!medication) return res.status(404).json({ message: 'Medication not found' });
        if (medication.user.toString() !== req.user.id) return res.status(401).json({ message: 'Not authorized' });

        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date();
        endOfDay.setHours(23, 59, 59, 999);

        const existingLog = await MedicationLog.findOne({
            user: req.user.id,
            medication: req.params.id,
            date: { $gte: startOfDay, $lte: endOfDay }
        });

        if (existingLog) return res.status(400).json({ message: 'Already marked as taken today' });

        const log = new MedicationLog({
            user: req.user.id,
            medication: req.params.id,
            date: new Date(),
            status: 'taken'
        });

        await log.save();
        res.json(log);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET api/medications/stats/streak
// @desc    Get user adherence streak and health score
// @access  Private
router.get('/stats/streak', authMiddleware, async (req, res) => {
    try {
        const logs = await MedicationLog.find({ user: req.user.id }).sort({ date: -1 });
        const medications = await Medication.find({ user: req.user.id });

        if (medications.length === 0) return res.json({ streak: 0, healthScore: 0 });

        let streak = 0;
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Simple streak calculation (consecutive days with at least one med taken)
        let currentDate = new Date(today);

        while (true) {
            const dayStart = new Date(currentDate);
            const dayEnd = new Date(currentDate);
            dayEnd.setHours(23, 59, 59, 999);

            const dayLogs = logs.filter(log => log.date >= dayStart && log.date <= dayEnd);

            if (dayLogs.length > 0) {
                streak++;
                currentDate.setDate(currentDate.getDate() - 1);
            } else {
                // If no logs today, streak might still be active if yesterday was logged
                if (currentDate.getTime() === today.getTime()) {
                    currentDate.setDate(currentDate.getDate() - 1);
                    continue;
                }
                break;
            }
        }

        // Health Score (based on last 7 days adherence)
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        const recentLogs = logs.filter(log => log.date >= sevenDaysAgo);

        const totalExpected = medications.length * 7;
        const healthScore = Math.min(100, Math.round((recentLogs.length / totalExpected) * 100));

        res.json({ streak, healthScore });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;

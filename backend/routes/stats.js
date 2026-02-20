const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const Vital = require('../models/Vitals');
const MedicationLog = require('../models/MedicationLog');
const Symptom = require('../models/Symptom');
const Medication = require('../models/Medication');

// @route   GET api/stats/summary
// @desc    Get health summary stats for the last 30 days
// @access  Private
router.get('/summary', auth, async (req, res) => {
    try {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        // 1. Vital Stats (Averages)
        const vitals = await Vital.find({
            user: req.user.id,
            date: { $gte: thirtyDaysAgo }
        });

        const vitalSummary = vitals.reduce((acc, curr) => {
            if (!acc[curr.type]) acc[curr.type] = { count: 0, sum: 0 };
            // For Blood Pressure (120/80), we just count it for now or take the systolic if numeric
            const val = parseFloat(curr.value);
            if (!isNaN(val)) {
                acc[curr.type].sum += val;
                acc[curr.type].count += 1;
            }
            return acc;
        }, {});

        // 2. Medication Adherence
        const logs = await MedicationLog.find({
            user: req.user.id,
            date: { $gte: thirtyDaysAgo }
        });

        const adherenceScore = logs.length; // Simplified: just count logs for now

        // 3. Symptom Frequency
        const symptoms = await Symptom.find({
            user: req.user.id,
            date: { $gte: thirtyDaysAgo }
        });

        const symptomCounts = symptoms.reduce((acc, curr) => {
            acc[curr.symptomName] = (acc[curr.symptomName] || 0) + 1;
            return acc;
        }, {});

        res.json({
            vitals: vitalSummary,
            adherenceScore,
            symptomFrequency: symptomCounts,
            totalLogs: {
                vitals: vitals.length,
                symptoms: symptoms.length,
                meds: logs.length
            }
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;

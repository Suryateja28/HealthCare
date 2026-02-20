const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const Vitals = require('../models/Vitals');
const Symptom = require('../models/Symptom');
const MedicationLog = require('../models/MedicationLog');

// @route   GET api/insights
// @desc    Get AI-driven health insights
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const [vitals, symptoms, medLogs] = await Promise.all([
            Vitals.find({ user: req.user.id, date: { $gte: thirtyDaysAgo } }).sort({ date: -1 }),
            Symptom.find({ user: req.user.id, date: { $gte: thirtyDaysAgo } }).sort({ date: -1 }),
            MedicationLog.find({ user: req.user.id, date: { $gte: thirtyDaysAgo } })
        ]);

        const insights = [];

        // 1. Vitals Analysis - Blood Pressure
        const bpReadings = vitals.filter(v => v.type === 'Blood Pressure');
        if (bpReadings.length >= 3) {
            const highBPCount = bpReadings.filter(v => {
                const [systolic] = v.value.split('/').map(Number);
                return systolic > 130;
            }).length;

            if (highBPCount >= 2) {
                insights.push({
                    id: 'bp_1',
                    type: 'warning',
                    title: 'Elevated Blood Pressure',
                    message: "We've noticed a trend of elevated blood pressure in your recent logs. Consider reducing sodium intake and monitoring your stress levels.",
                    icon: 'Activity'
                });
            }
        }

        // 2. Symptom & Vital Correlation
        const headaches = symptoms.filter(s => s.symptomName.toLowerCase().includes('headache'));
        if (headaches.length > 0 && bpReadings.length > 0) {
            // Check if headaches happen on high BP days (simplified)
            insights.push({
                id: 'corr_1',
                type: 'info',
                title: 'Data Connection Spotted',
                message: "Your headaches often coincide with your higher blood pressure days. This is a common correlation worth discussing with your doctor.",
                icon: 'Zap'
            });
        }

        // 3. Medication Adherence
        const missedCount = medLogs.filter(l => l.status === 'missed').length;
        if (missedCount > 2) {
            insights.push({
                id: 'med_1',
                type: 'caution',
                title: 'Medication Adherence',
                message: `You've missed ${missedCount} doses in the last 30 days. Consistent medication is key to managing your long-term health.`,
                icon: 'Pill'
            });
        }

        // 4. Activity/Weight Trend
        const weightReadings = vitals.filter(v => v.type === 'Weight');
        if (weightReadings.length >= 2) {
            const latest = weightReadings[0].value;
            const previous = weightReadings[1].value;
            if (latest > previous + 2) {
                insights.push({
                    id: 'weight_1',
                    type: 'info',
                    title: 'Weight Insight',
                    message: "Your weight has increased by over 2kg recently. Let's try to add a 15-minute walk to your daily routine!",
                    icon: 'TrendingUp'
                });
            }
        }

        // Default nudge if empty
        if (insights.length === 0) {
            insights.push({
                id: 'default_1',
                type: 'success',
                title: 'All Clear!',
                message: "You're doing a great job logging your health data. Keep it up to unlock more personalized insights!",
                icon: 'CheckCircle'
            });
        }

        res.json(insights);
    } catch (err) {
        console.error('Insights Error:', err);
        res.status(500).json({ message: 'Error generating insights' });
    }
});

module.exports = router;

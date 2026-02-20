const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const Vitals = require('../models/Vitals');
const LabResult = require('../models/LabResult');

// @route   GET api/marketplace/recommendations
// @desc    Get personalized health services based on user data
// @access  Private
router.get('/recommendations', auth, async (req, res) => {
    try {
        const [vitals, labs] = await Promise.all([
            Vitals.find({ user: req.user.id }).sort({ date: -1 }).limit(5),
            LabResult.find({ user: req.user.id }).sort({ date: -1 }).limit(5)
        ]);

        const recommendations = [];

        // Logic for Vitals (Blood Pressure)
        const latestBP = vitals.find(v => v.type === 'Blood Pressure');
        if (latestBP) {
            const [sys, dia] = latestBP.value.split('/').map(Number);
            if (sys > 140 || dia > 90) {
                recommendations.push({
                    id: 'bp-1',
                    title: 'Hypertension Consultation',
                    provider: 'City Cardiology Center',
                    price: '$80',
                    category: 'Specialist',
                    reason: 'Frequent high blood pressure readings detected.'
                });
            }
        }

        // Logic for Lab Results (Glucose)
        const latestGlucose = labs.find(l => l.testName.toLowerCase().includes('glucose'));
        if (latestGlucose && latestGlucose.value > 100) {
            recommendations.push({
                id: 'glucose-1',
                title: 'Diabetes Management Plan',
                provider: 'EndoCare Wellness',
                price: '$120',
                category: 'Program',
                reason: 'Slightly elevated blood glucose levels.'
            });
        }

        // Default recommendations
        recommendations.push({
            id: 'gen-1',
            title: 'Annual Comprehensive Blood Panel',
            provider: 'Quest Diagnostics',
            price: '$199',
            category: 'Lab Test',
            reason: 'Recommended for annual preventative health.'
        });

        recommendations.push({
            id: 'gen-2',
            title: 'Premium Yoga & Stress Relief',
            provider: 'Mindful Flow',
            price: '$29/mo',
            category: 'Wellness',
            reason: 'Promotes holistic health and recovery.'
        });

        res.json(recommendations);
    } catch (err) {
        console.error('Marketplace Recommendations Error:', err);
        res.status(500).json({ message: 'Error generating recommendations' });
    }
});

module.exports = router;

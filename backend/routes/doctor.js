const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const Appointment = require('../models/Appointment');
const User = require('../models/User');
const Vitals = require('../models/Vitals');
const Symptom = require('../models/Symptom');
const EmergencyProfile = require('../models/EmergencyProfile');

// Middleware to check if user is a doctor
const doctorAuth = (req, res, next) => {
    if (req.user.role !== 'doctor') {
        return res.status(403).json({ message: 'Access denied. Doctor portal only.' });
    }
    next();
};

// @route   GET api/doctor/patients
// @desc    Get all patients for the doctor (based on appointments)
// @access  Private/Doctor
router.get('/patients', [auth, doctorAuth], async (req, res) => {
    try {
        // Find appointments where this user is the doctor
        const appointments = await Appointment.find({ doctor: req.user.id })
            .populate('patient', 'name email')
            .sort({ date: -1 });

        // Extract unique patient objects
        const patientsMap = new Map();
        appointments.forEach(app => {
            if (app.patient && !patientsMap.has(app.patient._id.toString())) {
                patientsMap.set(app.patient._id.toString(), app.patient);
            }
        });

        res.json(Array.from(patientsMap.values()));
    } catch (err) {
        console.error('Doctor Patient List Error:', err);
        res.status(500).json({ message: 'Error fetching patients' });
    }
});

// @route   GET api/doctor/patient/:id/summary
// @desc    Get comprehensive medical summary for a specific patient
// @access  Private/Doctor
router.get('/patient/:id/summary', [auth, doctorAuth], async (req, res) => {
    try {
        const patientId = req.params.id;

        // Verify doctor has (or had) an appointment with this patient
        const hasAppointment = await Appointment.findOne({
            doctor: req.user.id,
            patient: patientId
        });

        if (!hasAppointment) {
            return res.status(403).json({ message: 'Access denied. You can only view summaries for your patients.' });
        }

        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const [patient, vitals, symptoms, emergency] = await Promise.all([
            User.findById(patientId).select('name email'),
            Vitals.find({ user: patientId, date: { $gte: thirtyDaysAgo } }).sort({ date: -1 }),
            Symptom.find({ user: patientId, date: { $gte: thirtyDaysAgo } }).sort({ date: -1 }),
            EmergencyProfile.findOne({ user: patientId })
        ]);

        res.json({
            patient,
            vitals,
            symptoms,
            emergency
        });
    } catch (err) {
        console.error('Patient Summary Error:', err);
        res.status(500).json({ message: 'Error generating patient summary' });
    }
});

module.exports = router;

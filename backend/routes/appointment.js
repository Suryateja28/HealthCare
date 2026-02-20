const express = require('express');
const Appointment = require('../models/Appointment');
const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// @route   GET /api/appointments
// @desc    Get all appointments for the logged-in user (patient or doctor)
router.get('/', authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        let query = {};

        if (user.role === 'doctor') {
            query = { doctor: req.user.id };
        } else {
            query = { patient: req.user.id };
        }

        const appointments = await Appointment.find(query)
            .populate('patient', 'name email')
            .populate('doctor', 'name email')
            .sort({ date: 1 });

        res.json(appointments);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST /api/appointments
// @desc    Create a new appointment
router.post('/', authMiddleware, async (req, res) => {
    const { doctorId, date, symptoms, notes } = req.body;

    try {
        const newAppointment = new Appointment({
            patient: req.user.id,
            doctor: doctorId,
            date,
            symptoms,
            notes
        });

        const appointment = await newAppointment.save();
        res.json(appointment);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   PUT /api/appointments/:id
// @desc    Update appointment status
router.put('/:id', authMiddleware, async (req, res) => {
    const { status, notes } = req.body;

    try {
        let appointment = await Appointment.findById(req.params.id);

        if (!appointment) return res.status(404).json({ msg: 'Appointment not found' });

        // Check if user is the doctor or patient involved
        if (appointment.doctor.toString() !== req.user.id && appointment.patient.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'User not authorized' });
        }

        const updatedFields = {};
        if (status) updatedFields.status = status;
        if (notes) updatedFields.notes = notes;

        appointment = await Appointment.findByIdAndUpdate(
            req.params.id,
            { $set: updatedFields },
            { new: true }
        );

        res.json(appointment);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   DELETE /api/appointments/:id
// @desc    Delete an appointment
router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        const appointment = await Appointment.findById(req.params.id);

        if (!appointment) return res.status(404).json({ msg: 'Appointment not found' });

        // Only patient can cancel/delete their appointment before it's approved? 
        // Or both can delete. Let's allow both for now.
        if (appointment.doctor.toString() !== req.user.id && appointment.patient.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'User not authorized' });
        }

        await Appointment.findByIdAndDelete(req.params.id);
        res.json({ msg: 'Appointment removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET /api/appointments/doctors
// @desc    Get all users with the 'doctor' role
router.get('/doctors', authMiddleware, async (req, res) => {
    try {
        const doctors = await User.find({ role: 'doctor' }).select('name email');
        res.json(doctors);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;

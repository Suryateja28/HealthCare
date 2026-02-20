const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Logging Middleware (TOP)
app.use((req, res, next) => {
    console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
    next();
});

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('Connected to MongoDB'))
    .catch((err) => console.error('MongoDB connection error:', err));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/medications', require('./routes/medication'));
app.use('/api/appointments', require('./routes/appointment'));
app.use('/api/vitals', require('./routes/vitals'));
app.use('/api/documents', require('./routes/document'));
app.use('/api/symptoms', require('./routes/symptom'));
app.use('/api/stats', require('./routes/stats'));
app.use('/api/emergency', require('./routes/emergency'));
app.use('/api/insights', require('./routes/insights'));
app.use('/api/doctor', require('./routes/doctor'));
app.use('/api/lab-results', require('./routes/labResults'));
app.use('/api/marketplace', require('./routes/marketplace'));
app.use('/api/groups', require('./routes/group'));

app.get('/', (req, res) => {
    res.send('HealthOps API is running...');
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

// Global Error Handler
app.use((err, req, res, next) => {
    console.error('Unhandled Error:', err);
    res.status(500).json({ message: 'Internal Server Error: ' + err.message });
});

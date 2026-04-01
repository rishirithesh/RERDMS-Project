const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const connectDB = require('./config/db');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Middleware
app.use(express.json()); // Built-in parsing for JSON
app.use(cors());
app.use(morgan('dev')); // Logging API calls

// Static folder for minimal frontend
app.use(express.static(path.join(__dirname, 'public')));

// Define basic route for testing
app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'success', message: 'RERDMS Backend is running' });
});

// Mount routers
app.use('/api/incidents', require('./routes/incidentRoutes'));
app.use('/api/units', require('./routes/unitRoutes'));
app.use('/api/resources', require('./routes/resourceRoutes'));
app.use('/api/callers', require('./routes/callerRoutes'));
app.use('/api/stats', require('./routes/statsRoutes'));

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

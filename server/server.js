const authRoutes = require('./auth');
const dns = require('node:dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const Opportunity = require('./Opportunity');
const Application = require('./Application');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);

// Test backend
app.get('/', (req, res) => {
  res.send('Volunteer Connect backend is running!');
});

// ==========================================
// OPPORTUNITIES API
// ==========================================

// Get all opportunities
app.get('/api/opportunities', async (req, res) => {
  try {
    const opportunities = await Opportunity.find().lean();
    res.json(opportunities);
  } catch (error) {
    console.error('Get opportunities error:', error.message);
    res.status(500).json({
      message: 'Failed to fetch opportunities'
    });
  }
});

// Create an opportunity
app.post('/api/opportunities', async (req, res) => {
  try {
    const opportunity = await Opportunity.create(req.body);
    res.status(201).json(opportunity);
  } catch (error) {
    console.error('Create opportunity error:', error.message);
    res.status(400).json({
      message: 'Failed to create opportunity',
      error: error.message
    });
  }
});

// ==========================================
// APPLICATIONS API
// ==========================================

// Get all applications
app.get('/api/applications', async (req, res) => {
  try {
    console.log('Applications route reached');

    const applications = await Application.find().lean();
    res.json(applications);
  } catch (error) {
    console.error('Get applications error:', error.message);
    res.status(500).json({
      message: 'Failed to fetch applications'
    });
  }
});

// Submit a new application
app.post('/api/applications', async (req, res) => {
  try {
    const application = await Application.create(req.body);

    res.status(201).json(application);
  } catch (error) {
    console.error('Create application error:', error.message);
    res.status(400).json({
      message: 'Failed to submit application',
      error: error.message
    });
  }
});

// ==========================================
// WITHDRAW APPLICATION
// ==========================================

app.patch('/api/applications/:id/withdraw', async (req, res) => {
  try {
    const application = await Application.findOne({
      id: req.params.id
    });

    // Check whether the application exists
    if (!application) {
      return res.status(404).json({
        message: 'Application not found'
      });
    }

    // Only pending applications can be withdrawn
    if (application.status !== 'pending') {
      return res.status(400).json({
        message: 'Only pending applications can be withdrawn',
        status: application.status
      });
    }

    // Save the withdrawal to MongoDB
    application.status = 'withdrawn';
    await application.save();

    console.log(
      `Application ${application.id} withdrawn successfully`
    );

    return res.json({
      message: 'Application withdrawn successfully',
      application
    });
  } catch (error) {
    console.error('Withdraw application error:', error.message);

    return res.status(500).json({
      message: 'Failed to withdraw application',
      error: error.message
    });
  }
});

// ==========================================
// START SERVER
// ==========================================

async function startServer() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error(
        'MONGODB_URI is missing from the server .env file'
      );
    }

    await mongoose.connect(process.env.MONGODB_URI);

    console.log('MongoDB connected successfully!');

    app.listen(PORT, () => {
      console.log(`Backend running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Backend startup failed:', error.message);
    process.exit(1);
  }
}

startServer();

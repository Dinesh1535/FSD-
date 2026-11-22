/**
 * TechFest 2026 - Express & MongoDB REST API Server
 * JNTUA Autonomous CSE - Full Stack Development (Modules II & III)
 * Provides RESTful endpoints for Registration, Feedback, and Analytics.
 */

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');

const Registration = require('./models/Registration');
const Feedback = require('./models/Feedback');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/techfest2026';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend from parent directory
app.use(express.static(path.join(__dirname, '..')));

// In-Memory Fallback Cache when MongoDB is not running locally
let memoryRegistrations = [];
let memoryFeedbacks = [];
let isMongoConnected = false;

// Connect to MongoDB
mongoose.connect(MONGO_URI)
  .then(() => {
    isMongoConnected = true;
    console.log(' Connected to MongoDB at:', MONGO_URI);
  })
  .catch(err => {
    console.warn(' MongoDB connection offline. Running in hybrid memory-store mode.');
  });

/* ==========================================================================
   REST API Endpoints (Module II & Module III)
   ========================================================================== */

// 1. Health check & status
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ONLINE',
    project: 'TechFest Registration and Feedback Portal API',
    mongoConnected: isMongoConnected,
    timestamp: new Date().toISOString()
  });
});

// 2. POST /api/register - Create participant registration
app.post('/api/register', async (req, res) => {
  try {
    const { fullName, email, phone, college, rollNo, dept, year, eventTrack, participationMode, accommodation } = req.body;

    if (!fullName || !email || !phone || !college || !rollNo || !dept || !year || !eventTrack) {
      return res.status(400).json({ error: 'All required registration fields must be provided.' });
    }

    const deptCode = dept.split(' ')[0].replace(/[^A-Z]/gi, '').substring(0, 3).toUpperCase() || 'CSE';
    const participantId = `TF26-${deptCode}-${Math.floor(1000 + Math.random() * 9000)}`;

    const regData = {
      participantId,
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      college: college.trim(),
      rollNo: rollNo.trim().toUpperCase(),
      dept,
      year,
      eventTrack,
      participationMode: participationMode || 'Individual',
      accommodation: accommodation || 'No',
      registeredAt: new Date()
    };

    if (isMongoConnected) {
      // Check duplicate
      const exists = await Registration.findOne({ $or: [{ email: regData.email }, { rollNo: regData.rollNo }] });
      if (exists) {
        return res.status(409).json({ error: 'Participant with this email or roll number is already registered.' });
      }
      const record = new Registration(regData);
      await record.save();
      return res.status(201).json({ message: 'Registration saved to MongoDB successfully!', data: record });
    } else {
      // In-memory fallback
      if (memoryRegistrations.some(r => r.email === regData.email || r.rollNo === regData.rollNo)) {
        return res.status(409).json({ error: 'Participant with this email or roll number is already registered.' });
      }
      memoryRegistrations.unshift(regData);
      return res.status(201).json({ message: 'Registration saved (Memory Mode)!', data: regData });
    }
  } catch (error) {
    console.error('Registration API error:', error);
    res.status(500).json({ error: 'Internal Server Error', details: error.message });
  }
});

// 3. GET /api/registrations - Retrieve registered participants with search/filter
app.get('/api/registrations', async (req, res) => {
  try {
    const { search, track } = req.query;

    if (isMongoConnected) {
      let query = {};
      if (track && track !== 'ALL') {
        query.eventTrack = new RegExp(track, 'i');
      }
      if (search) {
        query.$or = [
          { fullName: new RegExp(search, 'i') },
          { email: new RegExp(search, 'i') },
          { rollNo: new RegExp(search, 'i') },
          { college: new RegExp(search, 'i') }
        ];
      }
      const list = await Registration.find(query).sort({ registeredAt: -1 });
      return res.json({ count: list.length, data: list });
    } else {
      let list = memoryRegistrations;
      if (track && track !== 'ALL') list = list.filter(r => r.eventTrack && r.eventTrack.includes(track));
      if (search) {
        const s = search.toLowerCase();
        list = list.filter(r => 
          r.fullName.toLowerCase().includes(s) || 
          r.email.toLowerCase().includes(s) || 
          r.rollNo.toLowerCase().includes(s)
        );
      }
      return res.json({ count: list.length, data: list });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed fetching registrations' });
  }
});

// 4. POST /api/feedback - Store event feedback
app.post('/api/feedback', async (req, res) => {
  try {
    const { email, eventTrack, hearSource, overallRating, categoryRatings, npsScore, interests, comments } = req.body;

    if (!hearSource || !overallRating) {
      return res.status(400).json({ error: 'Source and rating are required.' });
    }

    // Lightweight sentiment prediction
    let sentiment = 'Neutral';
    const txt = (comments || '').toLowerCase();
    if (txt.includes('good') || txt.includes('great') || txt.includes('awesome') || txt.includes('excellent')) {
      sentiment = 'Positive';
    } else if (txt.includes('bad') || txt.includes('poor') || txt.includes('worst') || txt.includes('disappointed')) {
      sentiment = 'Constructive';
    }

    const feedbackData = {
      feedbackId: `FB-${Date.now()}`,
      email: email || 'anonymous@techfest.org',
      eventTrack: eventTrack || 'General',
      hearSource,
      overallRating: Number(overallRating),
      categoryRatings: categoryRatings || {},
      npsScore: npsScore ? Number(npsScore) : null,
      interests: interests || [],
      comments: comments || '',
      sentiment,
      submittedAt: new Date()
    };

    if (isMongoConnected) {
      const record = new Feedback(feedbackData);
      await record.save();
      return res.status(201).json({ message: 'Feedback stored in MongoDB!', data: record });
    } else {
      memoryFeedbacks.unshift(feedbackData);
      return res.status(201).json({ message: 'Feedback stored (Memory Mode)!', data: feedbackData });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed storing feedback', details: error.message });
  }
});

// 5. GET /api/feedbacks - Retrieve feedback records
app.get('/api/feedbacks', async (req, res) => {
  try {
    if (isMongoConnected) {
      const list = await Feedback.find().sort({ submittedAt: -1 });
      return res.json({ count: list.length, data: list });
    } else {
      return res.json({ count: memoryFeedbacks.length, data: memoryFeedbacks });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed fetching feedbacks' });
  }
});

// 6. GET /api/analytics - Summary KPI metrics for Dashboard (Form-to-Insight)
app.get('/api/analytics', async (req, res) => {
  try {
    const regs = isMongoConnected ? await Registration.find() : memoryRegistrations;
    const feeds = isMongoConnected ? await Feedback.find() : memoryFeedbacks;

    const totalReg = regs.length;
    const totalFeed = feeds.length;
    const avgRating = totalFeed > 0 ? (feeds.reduce((acc, f) => acc + f.overallRating, 0) / totalFeed).toFixed(2) : 0;

    res.json({
      totalRegistrations: totalReg,
      totalFeedbacks: totalFeed,
      averageRating: Number(avgRating),
      tracksBreakdown: regs.reduce((acc, r) => {
        acc[r.eventTrack] = (acc[r.eventTrack] || 0) + 1;
        return acc;
      }, {})
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed generating analytics' });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`🚀 TechFest Portal API Server running on port ${PORT}`);
  console.log(`📍 Web Interface: http://localhost:${PORT}`);
  console.log(`📡 REST API Health: http://localhost:${PORT}/api/health`);
  console.log(`====================================================`);
});

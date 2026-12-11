/**
 * TechFest 2026 - Module II Backend Server
 * Node.js + Express.js + Mongoose (MongoDB) + JWT Authentication + CORS
 */
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');

const studentRoutes = require('./routes/studentRoutes');
const contactRoutes = require('./routes/contactRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');
const { securityHeaders, errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/techfest2026';

// 1. Middleware: CORS, Body Parsing, Security Headers
app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(securityHeaders);

// Serve Frontend Static Files
app.use(express.static(path.join(__dirname, '..')));

// 2. MongoDB Connection (with automatic In-Memory Fallback if MongoDB is offline)
mongoose
  .connect(MONGO_URI)
  .then(() => console.log('Connected to MongoDB:', MONGO_URI))
  .catch(() => console.warn('MongoDB offline — running with in-memory fallback store.'));

// 3. Express REST API Routes
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    dbConnected: mongoose.connection.readyState === 1,
    timestamp: new Date().toISOString()
  });
});

app.use('/api/students', studentRoutes);
app.use('/api/contacts', contactRoutes);
app.use('/api/feedbacks', feedbackRoutes);

// 4. Centralized Error Handler
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`Angular Portal: http://localhost:${PORT}/angular-portal.html`);
});

/**
 * Module 3: React + Express + MongoDB + GridFS Backend Server
 * Supports:
 * 1. React Registration Form -> Express -> MongoDB
 * 2. Dynamic Feedback Form (Fetch & Display)
 * 3. MERN CRUD (Add, Update, Search, Delete)
 * 4. File Upload to MongoDB GridFS (with in-memory fallback)
 */
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');
const { Readable } = require('stream');

const app = express();
const PORT = process.env.PORT || 5001;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/techfest_mern_m3';

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static(__dirname));

// Mongoose Schemas
const registrationSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    rollNo: { type: String, required: true, trim: true, uppercase: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    event: { type: String, required: true }
  },
  { timestamps: true }
);

const feedbackSchema = new mongoose.Schema(
  {
    studentName: { type: String, required: true, trim: true },
    event: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comments: { type: String, required: true, trim: true }
  },
  { timestamps: true }
);

const Registration = mongoose.model('M3Registration', registrationSchema);
const Feedback = mongoose.model('M3Feedback', feedbackSchema);

// In-memory fallbacks when MongoDB is offline
const memRegs = [];
const memFeedbacks = [];
const memFiles = [];
let gridFSBucket = null;

const isDbConnected = () => mongoose.connection.readyState === 1;

mongoose
  .connect(MONGO_URI)
  .then(() => {
    gridFSBucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
      bucketName: 'techfest_uploads'
    });
    console.log('Connected to MongoDB & GridFSBucket:', MONGO_URI);
  })
  .catch(() => {
    console.warn('MongoDB offline — Module 3 running with in-memory fallback.');
  });

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', module: 'Module 3 MERN', dbConnected: isDbConnected() });
});

// ==========================================
// 1 & 3. MERN REGISTRATION & CRUD ROUTES
// ==========================================
app.get('/api/registrations', async (req, res) => {
  try {
    const q = (req.query.search || '').trim().toLowerCase();
    if (isDbConnected()) {
      const filter = q
        ? {
            $or: [
              { fullName: new RegExp(q, 'i') },
              { rollNo: new RegExp(q, 'i') },
              { email: new RegExp(q, 'i') },
              { event: new RegExp(q, 'i') }
            ]
          }
        : {};
      const data = await Registration.find(filter).sort({ createdAt: -1 });
      return res.json({ success: true, data });
    }
    const filtered = q
      ? memRegs.filter(
          (r) =>
            r.fullName.toLowerCase().includes(q) ||
            r.rollNo.toLowerCase().includes(q) ||
            r.email.toLowerCase().includes(q) ||
            r.event.toLowerCase().includes(q)
        )
      : memRegs;
    res.json({ success: true, data: filtered });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/registrations', async (req, res) => {
  try {
    const { fullName, rollNo, email, event } = req.body;
    if (!fullName || !rollNo || !email || !event) {
      return res.status(400).json({ success: false, error: 'All fields are required.' });
    }
    if (isDbConnected()) {
      const doc = await Registration.create({ fullName, rollNo, email, event });
      return res.status(201).json({ success: true, data: doc });
    }
    const item = { _id: 'r_' + Date.now(), fullName, rollNo: rollNo.toUpperCase(), email, event, createdAt: new Date().toISOString() };
    memRegs.unshift(item);
    res.status(201).json({ success: true, data: item });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.put('/api/registrations/:id', async (req, res) => {
  try {
    const { fullName, rollNo, email, event } = req.body;
    if (isDbConnected()) {
      const updated = await Registration.findByIdAndUpdate(
        req.params.id,
        { fullName, rollNo, email, event },
        { new: true, runValidators: true }
      );
      if (!updated) return res.status(404).json({ success: false, error: 'Not found' });
      return res.json({ success: true, data: updated });
    }
    const idx = memRegs.findIndex((r) => r._id === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, error: 'Not found' });
    memRegs[idx] = { ...memRegs[idx], fullName, rollNo, email, event };
    res.json({ success: true, data: memRegs[idx] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.delete('/api/registrations/:id', async (req, res) => {
  try {
    if (isDbConnected()) {
      const del = await Registration.findByIdAndDelete(req.params.id);
      if (!del) return res.status(404).json({ success: false, error: 'Not found' });
      return res.json({ success: true });
    }
    const idx = memRegs.findIndex((r) => r._id === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, error: 'Not found' });
    memRegs.splice(idx, 1);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// 2. DYNAMIC FEEDBACK ROUTES
// ==========================================
app.get('/api/feedbacks', async (req, res) => {
  try {
    const data = isDbConnected() ? await Feedback.find().sort({ createdAt: -1 }) : memFeedbacks;
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/feedbacks', async (req, res) => {
  try {
    const { studentName, event, rating, comments } = req.body;
    if (!studentName || !event || !rating || !comments) {
      return res.status(400).json({ success: false, error: 'All feedback fields are required.' });
    }
    if (isDbConnected()) {
      const doc = await Feedback.create({ studentName, event, rating: Number(rating), comments });
      return res.status(201).json({ success: true, data: doc });
    }
    const item = { _id: 'f_' + Date.now(), studentName, event, rating: Number(rating), comments, createdAt: new Date().toISOString() };
    memFeedbacks.unshift(item);
    res.status(201).json({ success: true, data: item });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// 4. FILE UPLOAD TO MONGODB GRIDFS
// ==========================================
app.post('/api/files/upload', async (req, res) => {
  try {
    const { filename, contentType, base64Data, size } = req.body;
    if (!filename || !base64Data) {
      return res.status(400).json({ success: false, error: 'File name and data are required.' });
    }

    const buffer = Buffer.from(base64Data.split(',').pop(), 'base64');

    if (isDbConnected() && gridFSBucket) {
      const uploadStream = gridFSBucket.openUploadStream(filename, {
        contentType: contentType || 'application/octet-stream'
      });
      Readable.from(buffer).pipe(uploadStream);

      uploadStream.on('finish', () => {
        res.status(201).json({
          success: true,
          storage: 'MongoDB GridFS',
          data: { _id: uploadStream.id, filename, contentType, size: buffer.length }
        });
      });
      uploadStream.on('error', (err) => res.status(500).json({ success: false, error: err.message }));
      return;
    }

    const fileItem = {
      _id: 'file_' + Date.now(),
      filename,
      contentType: contentType || 'application/octet-stream',
      size: size || buffer.length,
      uploadedAt: new Date().toISOString()
    };
    memFiles.unshift(fileItem);
    res.status(201).json({ success: true, storage: 'In-Memory GridFS Fallback', data: fileItem });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/files', async (req, res) => {
  try {
    if (isDbConnected() && gridFSBucket) {
      const files = await gridFSBucket.find().sort({ uploadDate: -1 }).toArray();
      return res.json({ success: true, data: files.map((f) => ({ _id: f._id, filename: f.filename, size: f.length, uploadedAt: f.uploadDate })) });
    }
    res.json({ success: true, data: memFiles });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Module 3 MERN Server running at http://localhost:${PORT}`);
});

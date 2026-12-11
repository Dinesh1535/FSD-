const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const Student = require('../models/Student');
const { authenticateToken, JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

// In-memory fallback array when MongoDB is offline
const memoryStudents = [];
const isDbConnected = () => mongoose.connection.readyState === 1;

/**
 * POST /api/students/register
 * Student Registration Form -> POST to Node.js -> store in MongoDB + return JWT
 */
router.post('/register', async (req, res, next) => {
  try {
    const { fullName, rollNo, email, phone, college, event, password } = req.body;

    if (!fullName || !rollNo || !email || !phone || !college || !event || !password) {
      return res.status(400).json({ success: false, error: 'All registration fields are required.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return res.status(400).json({ success: false, error: 'Invalid email format.' });
    }
    if (!/^[6-9]\d{9}$/.test(phone)) {
      return res.status(400).json({ success: false, error: 'Enter a valid 10-digit mobile number.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, error: 'Password must be at least 6 characters.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const normalizedEmail = email.trim().toLowerCase();

    let savedStudent;
    if (isDbConnected()) {
      const existing = await Student.findOne({ email: normalizedEmail });
      if (existing) {
        return res.status(409).json({ success: false, error: 'Email is already registered.' });
      }
      const student = new Student({
        fullName: fullName.trim(),
        rollNo: rollNo.trim().toUpperCase(),
        email: normalizedEmail,
        phone: phone.trim(),
        college: college.trim(),
        event,
        passwordHash
      });
      await student.save();
      savedStudent = student.toObject();
      delete savedStudent.passwordHash;
    } else {
      if (memoryStudents.some((s) => s.email === normalizedEmail)) {
        return res.status(409).json({ success: false, error: 'Email is already registered.' });
      }
      savedStudent = {
        _id: 'mem_' + Date.now(),
        fullName: fullName.trim(),
        rollNo: rollNo.trim().toUpperCase(),
        email: normalizedEmail,
        phone: phone.trim(),
        college: college.trim(),
        event,
        passwordHash,
        createdAt: new Date().toISOString()
      };
      memoryStudents.unshift(savedStudent);
      const { passwordHash: _, ...safeUser } = savedStudent;
      savedStudent = safeUser;
    }

    const token = jwt.sign(
      { id: savedStudent._id, email: savedStudent.email, fullName: savedStudent.fullName },
      JWT_SECRET,
      { expiresIn: '2h' }
    );

    res.status(201).json({
      success: true,
      message: 'Student registered successfully!',
      token,
      data: savedStudent
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/students/login
 * Authenticate student and issue JWT
 */
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Email and password are required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    let student;

    if (isDbConnected()) {
      student = await Student.findOne({ email: normalizedEmail }).select('+passwordHash');
    } else {
      student = memoryStudents.find((s) => s.email === normalizedEmail);
    }

    if (!student) {
      return res.status(401).json({ success: false, error: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, student.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ success: false, error: 'Invalid email or password.' });
    }

    const token = jwt.sign(
      { id: student._id, email: student.email, fullName: student.fullName },
      JWT_SECRET,
      { expiresIn: '2h' }
    );

    res.json({
      success: true,
      message: 'Login successful!',
      token,
      user: {
        _id: student._id,
        fullName: student.fullName,
        rollNo: student.rollNo,
        email: student.email,
        college: student.college,
        event: student.event
      }
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/students
 * View all registered students (CRUD - Read)
 */
router.get('/', async (req, res, next) => {
  try {
    const list = isDbConnected()
      ? await Student.find().sort({ createdAt: -1 })
      : memoryStudents.map(({ passwordHash, ...rest }) => rest);

    res.json({ success: true, count: list.length, data: list });
  } catch (err) {
    next(err);
  }
});

/**
 * PUT /api/students/:id
 * Update student details (CRUD - Update, Protected by JWT)
 */
router.put('/:id', authenticateToken, async (req, res, next) => {
  try {
    const { fullName, rollNo, phone, college, event } = req.body;
    const updates = {};
    if (fullName) updates.fullName = fullName.trim();
    if (rollNo) updates.rollNo = rollNo.trim().toUpperCase();
    if (phone) updates.phone = phone.trim();
    if (college) updates.college = college.trim();
    if (event) updates.event = event;

    let updated;
    if (isDbConnected()) {
      updated = await Student.findByIdAndUpdate(req.params.id, updates, {
        new: true,
        runValidators: true
      });
    } else {
      const idx = memoryStudents.findIndex((s) => s._id === req.params.id);
      if (idx !== -1) {
        memoryStudents[idx] = { ...memoryStudents[idx], ...updates, updatedAt: new Date().toISOString() };
        const { passwordHash, ...safe } = memoryStudents[idx];
        updated = safe;
      }
    }

    if (!updated) {
      return res.status(404).json({ success: false, error: 'Student record not found.' });
    }

    res.json({ success: true, message: 'Student updated successfully!', data: updated });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/students/:id
 * Delete student record (CRUD - Delete, Protected by JWT)
 */
router.delete('/:id', authenticateToken, async (req, res, next) => {
  try {
    let deleted;
    if (isDbConnected()) {
      deleted = await Student.findByIdAndDelete(req.params.id);
    } else {
      const idx = memoryStudents.findIndex((s) => s._id === req.params.id);
      if (idx !== -1) {
        deleted = memoryStudents.splice(idx, 1)[0];
      }
    }

    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Student record not found.' });
    }

    res.json({ success: true, message: 'Student record deleted.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

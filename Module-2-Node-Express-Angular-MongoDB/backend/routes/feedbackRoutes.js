const express = require('express');
const mongoose = require('mongoose');
const Feedback = require('../models/Feedback');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
const memoryFeedbacks = [];
const isDbConnected = () => mongoose.connection.readyState === 1;

/**
 * POST /api/feedbacks
 * Lab Exercise 2: Feedback Management System with input validation & database persistence
 */
router.post('/', async (req, res, next) => {
  try {
    const { studentName, email, event, rating, comments } = req.body;

    if (!studentName || !email || !event || !rating || !comments) {
      return res.status(400).json({ success: false, error: 'All feedback fields are required.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return res.status(400).json({ success: false, error: 'Enter a valid email address.' });
    }
    const numRating = Number(rating);
    if (isNaN(numRating) || numRating < 1 || numRating > 5) {
      return res.status(400).json({ success: false, error: 'Rating must be between 1 and 5.' });
    }
    if (comments.trim().length < 5) {
      return res.status(400).json({ success: false, error: 'Comments must be at least 5 characters.' });
    }

    let saved;
    if (isDbConnected()) {
      saved = await Feedback.create({
        studentName: studentName.trim(),
        email: email.trim().toLowerCase(),
        event,
        rating: numRating,
        comments: comments.trim()
      });
    } else {
      saved = {
        _id: 'fb_' + Date.now(),
        studentName: studentName.trim(),
        email: email.trim().toLowerCase(),
        event,
        rating: numRating,
        comments: comments.trim(),
        createdAt: new Date().toISOString()
      };
      memoryFeedbacks.unshift(saved);
    }

    res.status(201).json({
      success: true,
      message: 'Feedback submitted and persisted!',
      data: saved
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/feedbacks
 * View all feedback records
 */
router.get('/', async (req, res, next) => {
  try {
    const list = isDbConnected() ? await Feedback.find().sort({ createdAt: -1 }) : memoryFeedbacks;
    res.json({ success: true, count: list.length, data: list });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/feedbacks/:id
 * Delete feedback record (Protected by JWT)
 */
router.delete('/:id', authenticateToken, async (req, res, next) => {
  try {
    let deleted;
    if (isDbConnected()) {
      deleted = await Feedback.findByIdAndDelete(req.params.id);
    } else {
      const idx = memoryFeedbacks.findIndex((f) => f._id === req.params.id);
      if (idx !== -1) deleted = memoryFeedbacks.splice(idx, 1)[0];
    }

    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Feedback not found.' });
    }
    res.json({ success: true, message: 'Feedback deleted.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

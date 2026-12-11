const express = require('express');
const mongoose = require('mongoose');
const Contact = require('../models/Contact');

const router = express.Router();
const memoryContacts = [];
const isDbConnected = () => mongoose.connection.readyState === 1;

/**
 * POST /api/contacts
 * Lab Exercise 1: Implement a Contact Form using Express routes and MongoDB backend
 */
router.post('/', async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({ success: false, error: 'All contact fields are required.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return res.status(400).json({ success: false, error: 'Please provide a valid email address.' });
    }
    if (message.trim().length < 5) {
      return res.status(400).json({ success: false, error: 'Message must be at least 5 characters.' });
    }

    let saved;
    if (isDbConnected()) {
      saved = await Contact.create({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        subject: subject.trim(),
        message: message.trim()
      });
    } else {
      saved = {
        _id: 'cnt_' + Date.now(),
        name: name.trim(),
        email: email.trim().toLowerCase(),
        subject: subject.trim(),
        message: message.trim(),
        createdAt: new Date().toISOString()
      };
      memoryContacts.unshift(saved);
    }

    res.status(201).json({
      success: true,
      message: 'Contact inquiry submitted successfully!',
      data: saved
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/contacts
 * Retrieve contact messages
 */
router.get('/', async (req, res, next) => {
  try {
    const list = isDbConnected() ? await Contact.find().sort({ createdAt: -1 }) : memoryContacts;
    res.json({ success: true, count: list.length, data: list });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

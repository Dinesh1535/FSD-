const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema({
  participantId: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  fullName: {
    type: String,
    required: [true, 'Full name is required'],
    trim: true,
    minlength: 3
  },
  email: {
    type: String,
    required: [true, 'Valid email is required'],
    unique: true,
    lowercase: true,
    trim: true
  },
  phone: {
    type: String,
    required: [true, '10-digit mobile number is required'],
    match: [/^[6-9]\d{9}$/, 'Invalid Indian mobile number format']
  },
  college: {
    type: String,
    required: [true, 'College name is required'],
    trim: true
  },
  rollNo: {
    type: String,
    required: [true, 'Roll number is required'],
    trim: true
  },
  dept: {
    type: String,
    required: true
  },
  year: {
    type: String,
    required: true
  },
  eventTrack: {
    type: String,
    required: true
  },
  participationMode: {
    type: String,
    default: 'Individual'
  },
  accommodation: {
    type: String,
    default: 'No'
  },
  registeredAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Registration', registrationSchema);

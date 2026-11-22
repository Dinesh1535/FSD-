const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
  feedbackId: {
    type: String,
    required: true,
    unique: true
  },
  email: {
    type: String,
    lowercase: true,
    trim: true,
    default: 'anonymous@techfest.org'
  },
  eventTrack: {
    type: String,
    default: 'General'
  },
  hearSource: {
    type: String,
    required: true
  },
  overallRating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  categoryRatings: {
    content: { type: Number, default: 0 },
    logistics: { type: Number, default: 0 },
    food: { type: Number, default: 0 },
    mentorship: { type: Number, default: 0 }
  },
  npsScore: {
    type: Number,
    min: 1,
    max: 10
  },
  interests: [{
    type: String
  }],
  comments: {
    type: String,
    trim: true,
    maxlength: 400
  },
  sentiment: {
    type: String,
    default: 'Neutral'
  },
  submittedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Feedback', feedbackSchema);

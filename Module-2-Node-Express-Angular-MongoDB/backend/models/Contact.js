const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: 2
    },
    email: {
      type: String,
      required: [true, 'Valid email is required'],
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, 'Invalid email format']
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true
    },
    message: {
      type: String,
      required: [true, 'Message cannot be empty'],
      trim: true,
      minlength: 5,
      maxlength: 1000
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Contact', contactSchema);

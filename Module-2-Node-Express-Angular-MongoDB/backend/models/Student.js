const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [3, 'Full name must be at least 3 characters']
    },
    rollNo: {
      type: String,
      required: [true, 'Roll number is required'],
      trim: true,
      uppercase: true
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, 'Please enter a valid email address']
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      match: [/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number']
    },
    college: {
      type: String,
      required: [true, 'College name is required'],
      trim: true
    },
    event: {
      type: String,
      required: [true, 'Event selection is required'],
      enum: ['Hackathon', 'Robotics', 'Games', 'Dancing', 'Coding Quiz']
    },
    passwordHash: {
      type: String,
      required: true,
      select: false
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Student', studentSchema);

const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  experienceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Experience',
    required: [true, 'Experience ID is required']
  },
  hostId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Host ID is required']
  },
  participants: {
    type: Number,
    required: [true, 'Number of participants is required'],
    min: [1, 'Must have at least 1 participant'],
    max: [50, 'Cannot exceed 50 participants']
  },
  selectedDate: {
    type: Date,
    required: [true, 'Selected date is required'],
    validate: {
      validator: function(v) {
        return v > new Date();
      },
      message: 'Selected date must be in the future'
    }
  },
  specialRequests: {
    type: String,
    maxlength: [1000, 'Special requests cannot exceed 1000 characters'],
    default: ''
  },
  contactInfo: {
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true
    },
    emergencyContact: {
      type: String,
      required: [true, 'Emergency contact is required'],
      trim: true
    }
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed'],
    default: 'pending'
  },
  totalPrice: {
    type: Number,
    required: [true, 'Total price is required'],
    min: [0, 'Total price cannot be negative']
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'refunded', 'failed'],
    default: 'pending'
  },
  cancellationReason: {
    type: String,
    maxlength: [500, 'Cancellation reason cannot exceed 500 characters'],
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update timestamp on save
bookingSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Calculate total price before saving
bookingSchema.pre('save', async function(next) {
  if (this.isModified('participants') || this.isModified('experienceId')) {
    try {
      const Experience = mongoose.model('Experience');
      const experience = await Experience.findById(this.experienceId);
      if (experience) {
        this.totalPrice = experience.price * this.participants;
      }
    } catch (error) {
      console.error('Error calculating total price:', error);
    }
  }
  next();
});

// Index for better query performance
bookingSchema.index({ userId: 1, createdAt: -1 });
bookingSchema.index({ hostId: 1, selectedDate: -1 });
bookingSchema.index({ experienceId: 1, selectedDate: -1 });
bookingSchema.index({ status: 1, selectedDate: -1 });

module.exports = mongoose.model('Booking', bookingSchema);
const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Activity name is required'],
    trim: true,
    maxlength: [200, 'Activity name cannot exceed 200 characters']
  },
  description: {
    type: String,
    maxlength: [500, 'Activity description cannot exceed 500 characters'],
    default: ''
  },
  time: {
    type: String,
    required: [true, 'Activity time is required'],
    match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Time must be in HH:MM format']
  },
  location: {
    type: String,
    trim: true,
    maxlength: [200, 'Location cannot exceed 200 characters'],
    default: ''
  },
  estimatedCost: {
    type: Number,
    min: 0,
    default: 0
  }
}, { _id: false });

const itinerarySchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  destination: {
    type: String,
    required: [true, 'Destination is required'],
    trim: true,
    maxlength: [100, 'Destination cannot exceed 100 characters']
  },
  startDate: {
    type: Date,
    validate: {
      validator: function(v) {
        return !this.endDate || v <= this.endDate;
      },
      message: 'Start date must be before or equal to end date'
    }
  },
  endDate: {
    type: Date,
    validate: {
      validator: function(v) {
        return !this.startDate || v >= this.startDate;
      },
      message: 'End date must be after or equal to start date'
    }
  },
  activities: [activitySchema],
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  notes: {
    type: String,
    maxlength: [1000, 'Notes cannot exceed 1000 characters'],
    default: ''
  },
  estimatedBudget: {
    type: Number,
    min: 0,
    default: 0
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
itinerarySchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Calculate estimated budget based on activities
itinerarySchema.methods.calculateBudget = function() {
  this.estimatedBudget = this.activities.reduce((total, activity) => {
    return total + (activity.estimatedCost || 0);
  }, 0);
};

// Index for better query performance
itinerarySchema.index({ userId: 1, createdAt: -1 });
itinerarySchema.index({ destination: 'text', title: 'text' });
itinerarySchema.index({ isPublic: 1, createdAt: -1 });

module.exports = mongoose.model('Itinerary', itinerarySchema);
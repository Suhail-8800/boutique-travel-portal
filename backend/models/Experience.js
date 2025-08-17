const mongoose = require('mongoose');

const experienceSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  duration: {
    type: String,
    required: [true, 'Duration is required'],
    trim: true
  },
  maxParticipants: {
    type: Number,
    required: [true, 'Max participants is required'],
    min: [1, 'Max participants must be at least 1'],
    max: [100, 'Max participants cannot exceed 100']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['cultural', 'food', 'adventure', 'nature', 'history', 'art'],
    lowercase: true
  },
  location: {
    type: String,
    required: [true, 'Location is required'],
    trim: true
  },
  images: [{
    type: String,
    validate: {
      validator: function(v) {
        return /^https?:\/\/.+/.test(v);
      },
      message: 'Image must be a valid URL'
    }
  }],
  hostId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Host ID is required']
  },
  hostName: {
    type: String,
    required: [true, 'Host name is required']
  },
  featured: {
    type: Boolean,
    default: false
  },
  rating: {
    type: Number,
    min: 0,
    max: 5,
    default: 0
  },
  reviewCount: {
    type: Number,
    default: 0,
    min: 0
  },
  availability: {
    type: [String], // Array of available days: ['monday', 'tuesday', etc.]
    default: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
  },
  isActive: {
    type: Boolean,
    default: true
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
experienceSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Index for better search performance
experienceSchema.index({ location: 'text', title: 'text', description: 'text' });
experienceSchema.index({ category: 1, isActive: 1 });
experienceSchema.index({ hostId: 1, isActive: 1 });
experienceSchema.index({ featured: 1, isActive: 1 });

module.exports = mongoose.model('Experience', experienceSchema);
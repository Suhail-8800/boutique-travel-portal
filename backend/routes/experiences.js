const express = require('express');
const Experience = require('../models/Experience');
const { authMiddleware, hostMiddleware } = require('../middleware/auth');

const router = express.Router();

// Get all experiences with filtering and search
router.get('/', async (req, res) => {
  try {
    const { 
      category, 
      location, 
      minPrice, 
      maxPrice, 
      featured, 
      search,
      limit = 20,
      page = 1,
      sort = 'createdAt'
    } = req.query;

    // Build query
    let query = { isActive: true };

    if (category && category !== 'all') {
      query.category = category;
    }

    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseFloat(minPrice);
      if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }

    if (featured === 'true') {
      query.featured = true;
    }

    if (search) {
      query.$text = { $search: search };
    }

    // Build sort options
    let sortOptions = {};
    switch (sort) {
      case 'price_low':
        sortOptions.price = 1;
        break;
      case 'price_high':
        sortOptions.price = -1;
        break;
      case 'rating':
        sortOptions.rating = -1;
        break;
      case 'newest':
        sortOptions.createdAt = -1;
        break;
      default:
        sortOptions.createdAt = -1;
    }

    const limitNum = Math.min(parseInt(limit), 50); // Max 50 results
    const skip = (parseInt(page) - 1) * limitNum;

    const experiences = await Experience.find(query)
      .sort(sortOptions)
      .limit(limitNum)
      .skip(skip)
      .populate('hostId', 'name profileImage location')
      .lean();

    const total = await Experience.countDocuments(query);

    res.json({
      experiences: experiences.map(exp => ({
        ...exp,
        hostName: exp.hostId?.name || exp.hostName
      })),
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limitNum),
        limit: limitNum
      }
    });
  } catch (error) {
    console.error('Get experiences error:', error);
    res.status(500).json({ error: 'Server error fetching experiences' });
  }
});

// Get single experience by ID
router.get('/:id', async (req, res) => {
  try {
    const experience = await Experience.findOne({ _id: req.params.id, isActive: true })
      .populate('hostId', 'name profileImage location bio phoneNumber');

    if (!experience) {
      return res.status(404).json({ error: 'Experience not found' });
    }

    res.json({ experience });
  } catch (error) {
    console.error('Get experience error:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid experience ID' });
    }
    res.status(500).json({ error: 'Server error fetching experience' });
  }
});

// Get experiences by host
router.get('/host/:hostId', authMiddleware, async (req, res) => {
  try {
    const experiences = await Experience.find({ 
      hostId: req.params.hostId,
      isActive: true 
    }).sort({ createdAt: -1 });

    res.json({ experiences });
  } catch (error) {
    console.error('Get host experiences error:', error);
    res.status(500).json({ error: 'Server error fetching host experiences' });
  }
});

// Create new experience (hosts only)
router.post('/', authMiddleware, hostMiddleware, async (req, res) => {
  try {
    const {
      title,
      description,
      price,
      duration,
      maxParticipants,
      category,
      location,
      images,
      availability
    } = req.body;

    const experience = new Experience({
      title,
      description,
      price: parseFloat(price),
      duration,
      maxParticipants: parseInt(maxParticipants),
      category: category.toLowerCase(),
      location,
      images: images ? images.filter(img => img.trim() !== '') : [],
      availability: availability || undefined,
      hostId: req.userId,
      hostName: req.user.name
    });

    await experience.save();

    res.status(201).json({
      message: 'Experience created successfully',
      experience
    });
  } catch (error) {
    console.error('Create experience error:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: Object.values(error.errors).map(e => e.message)
      });
    }
    res.status(500).json({ error: 'Server error creating experience' });
  }
});

// Update experience (host only)
router.put('/:id', authMiddleware, hostMiddleware, async (req, res) => {
  try {
    const experience = await Experience.findOne({ 
      _id: req.params.id, 
      hostId: req.userId,
      isActive: true 
    });

    if (!experience) {
      return res.status(404).json({ error: 'Experience not found or unauthorized' });
    }

    const {
      title,
      description,
      price,
      duration,
      maxParticipants,
      category,
      location,
      images,
      availability
    } = req.body;

    // Update fields
    if (title !== undefined) experience.title = title;
    if (description !== undefined) experience.description = description;
    if (price !== undefined) experience.price = parseFloat(price);
    if (duration !== undefined) experience.duration = duration;
    if (maxParticipants !== undefined) experience.maxParticipants = parseInt(maxParticipants);
    if (category !== undefined) experience.category = category.toLowerCase();
    if (location !== undefined) experience.location = location;
    if (images !== undefined) experience.images = images.filter(img => img.trim() !== '');
    if (availability !== undefined) experience.availability = availability;

    await experience.save();

    res.json({
      message: 'Experience updated successfully',
      experience
    });
  } catch (error) {
    console.error('Update experience error:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: Object.values(error.errors).map(e => e.message)
      });
    }
    if (error.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid experience ID' });
    }
    res.status(500).json({ error: 'Server error updating experience' });
  }
});

// Delete experience (soft delete - host only)
router.delete('/:id', authMiddleware, hostMiddleware, async (req, res) => {
  try {
    const experience = await Experience.findOne({ 
      _id: req.params.id, 
      hostId: req.userId 
    });

    if (!experience) {
      return res.status(404).json({ error: 'Experience not found or unauthorized' });
    }

    experience.isActive = false;
    await experience.save();

    res.json({ message: 'Experience deleted successfully' });
  } catch (error) {
    console.error('Delete experience error:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid experience ID' });
    }
    res.status(500).json({ error: 'Server error deleting experience' });
  }
});

module.exports = router;
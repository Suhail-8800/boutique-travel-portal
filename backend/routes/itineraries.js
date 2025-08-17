const express = require('express');
const Itinerary = require('../models/Itinerary');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// Get user's itineraries
router.get('/:userId', authMiddleware, async (req, res) => {
  try {
    // Check if user is accessing their own itineraries
    if (req.params.userId !== req.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const itineraries = await Itinerary.find({ userId: req.userId })
      .sort({ createdAt: -1 });

    res.json({ itineraries });
  } catch (error) {
    console.error('Get itineraries error:', error);
    res.status(500).json({ error: 'Server error fetching itineraries' });
  }
});

// Get single itinerary
router.get('/single/:id', authMiddleware, async (req, res) => {
  try {
    const itinerary = await Itinerary.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    if (!itinerary) {
      return res.status(404).json({ error: 'Itinerary not found' });
    }

    res.json({ itinerary });
  } catch (error) {
    console.error('Get itinerary error:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid itinerary ID' });
    }
    res.status(500).json({ error: 'Server error fetching itinerary' });
  }
});

// Create new itinerary
router.post('/', authMiddleware, async (req, res) => {
  try {
    const {
      title,
      destination,
      startDate,
      endDate,
      activities,
      isPublic,
      tags,
      notes
    } = req.body;

    const itinerary = new Itinerary({
      title,
      destination,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      activities: activities || [],
      userId: req.userId,
      isPublic: Boolean(isPublic),
      tags: tags || [],
      notes: notes || ''
    });

    // Calculate estimated budget
    itinerary.calculateBudget();

    await itinerary.save();

    res.status(201).json({
      message: 'Itinerary created successfully',
      itinerary
    });
  } catch (error) {
    console.error('Create itinerary error:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: Object.values(error.errors).map(e => e.message)
      });
    }
    res.status(500).json({ error: 'Server error creating itinerary' });
  }
});

// Update itinerary
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const itinerary = await Itinerary.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    if (!itinerary) {
      return res.status(404).json({ error: 'Itinerary not found' });
    }

    const {
      title,
      destination,
      startDate,
      endDate,
      activities,
      isPublic,
      tags,
      notes
    } = req.body;

    // Update fields
    if (title !== undefined) itinerary.title = title;
    if (destination !== undefined) itinerary.destination = destination;
    if (startDate !== undefined) itinerary.startDate = startDate ? new Date(startDate) : undefined;
    if (endDate !== undefined) itinerary.endDate = endDate ? new Date(endDate) : undefined;
    if (activities !== undefined) itinerary.activities = activities;
    if (isPublic !== undefined) itinerary.isPublic = Boolean(isPublic);
    if (tags !== undefined) itinerary.tags = tags;
    if (notes !== undefined) itinerary.notes = notes;

    // Recalculate budget
    itinerary.calculateBudget();

    await itinerary.save();

    res.json({
      message: 'Itinerary updated successfully',
      itinerary
    });
  } catch (error) {
    console.error('Update itinerary error:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: Object.values(error.errors).map(e => e.message)
      });
    }
    if (error.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid itinerary ID' });
    }
    res.status(500).json({ error: 'Server error updating itinerary' });
  }
});

// Delete itinerary
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const itinerary = await Itinerary.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId
    });

    if (!itinerary) {
      return res.status(404).json({ error: 'Itinerary not found' });
    }

    res.json({ message: 'Itinerary deleted successfully' });
  } catch (error) {
    console.error('Delete itinerary error:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid itinerary ID' });
    }
    res.status(500).json({ error: 'Server error deleting itinerary' });
  }
});

// Get public itineraries (for inspiration)
router.get('/public/browse', async (req, res) => {
  try {
    const { destination, limit = 10, page = 1 } = req.query;

    let query = { isPublic: true };

    if (destination) {
      query.destination = { $regex: destination, $options: 'i' };
    }

    const limitNum = Math.min(parseInt(limit), 20);
    const skip = (parseInt(page) - 1) * limitNum;

    const itineraries = await Itinerary.find(query)
      .select('-userId') // Don't expose user IDs
      .sort({ createdAt: -1 })
      .limit(limitNum)
      .skip(skip)
      .lean();

    const total = await Itinerary.countDocuments(query);

    res.json({
      itineraries,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limitNum),
        limit: limitNum
      }
    });
  } catch (error) {
    console.error('Get public itineraries error:', error);
    res.status(500).json({ error: 'Server error fetching public itineraries' });
  }
});

module.exports = router;
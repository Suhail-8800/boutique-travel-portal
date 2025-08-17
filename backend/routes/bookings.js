const express = require('express');
const Booking = require('../models/Booking');
const Experience = require('../models/Experience');
const { authMiddleware, hostMiddleware } = require('../middleware/auth');

const router = express.Router();

// Create new booking
router.post('/', authMiddleware, async (req, res) => {
  try {
    const {
      experienceId,
      participants,
      selectedDate,
      specialRequests,
      contactInfo
    } = req.body;

    // Validate experience exists and is active
    const experience = await Experience.findOne({ _id: experienceId, isActive: true })
      .populate('hostId', '_id');

    if (!experience) {
      return res.status(404).json({ error: 'Experience not found or unavailable' });
    }

    // Check if participants doesn't exceed max
    if (participants > experience.maxParticipants) {
      return res.status(400).json({ 
        error: `Maximum ${experience.maxParticipants} participants allowed` 
      });
    }

    // Check if date is in the future
    const bookingDate = new Date(selectedDate);
    if (bookingDate <= new Date()) {
      return res.status(400).json({ error: 'Booking date must be in the future' });
    }

    const booking = new Booking({
      userId: req.userId,
      experienceId,
      hostId: experience.hostId._id,
      participants: parseInt(participants),
      selectedDate: bookingDate,
      specialRequests: specialRequests || '',
      contactInfo: {
        phone: contactInfo.phone,
        emergencyContact: contactInfo.emergencyContact
      },
      totalPrice: experience.price * participants
    });

    await booking.save();

    // Populate the booking with experience details for response
    const populatedBooking = await Booking.findById(booking._id)
      .populate('experienceId', 'title location images hostName')
      .populate('userId', 'name email');

    res.status(201).json({
      message: 'Booking created successfully',
      booking: populatedBooking
    });
  } catch (error) {
    console.error('Create booking error:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: Object.values(error.errors).map(e => e.message)
      });
    }
    res.status(500).json({ error: 'Server error creating booking' });
  }
});

// Get user's bookings
router.get('/user/:userId', authMiddleware, async (req, res) => {
  try {
    // Check if user is accessing their own bookings
    if (req.params.userId !== req.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const bookings = await Booking.find({ userId: req.userId })
      .populate('experienceId', 'title location images price hostName')
      .sort({ createdAt: -1 });

    res.json({ bookings });
  } catch (error) {
    console.error('Get user bookings error:', error);
    res.status(500).json({ error: 'Server error fetching bookings' });
  }
});

// Get host's bookings
router.get('/host/:hostId', authMiddleware, hostMiddleware, async (req, res) => {
  try {
    // Check if user is accessing their own hosted bookings
    if (req.params.hostId !== req.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const bookings = await Booking.find({ hostId: req.userId })
      .populate('experienceId', 'title location')
      .populate('userId', 'name email')
      .sort({ selectedDate: 1 });

    res.json({ bookings });
  } catch (error) {
    console.error('Get host bookings error:', error);
    res.status(500).json({ error: 'Server error fetching host bookings' });
  }
});

// Get booking summary for host dashboard
router.get('/host/:hostId/summary', authMiddleware, hostMiddleware, async (req, res) => {
  try {
    // Check authorization
    if (req.params.hostId !== req.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const now = new Date();

    const [
      totalBookings,
      revenueResult,
      upcomingBookings
    ] = await Promise.all([
      Booking.countDocuments({ hostId: req.userId, status: { $ne: 'cancelled' } }),
      Booking.aggregate([
        { 
          $match: { 
            hostId: req.userId, 
            status: { $in: ['confirmed', 'completed'] } 
          } 
        },
        { 
          $group: { 
            _id: null, 
            totalRevenue: { $sum: '$totalPrice' } 
          } 
        }
      ]),
      Booking.countDocuments({ 
        hostId: req.userId, 
        selectedDate: { $gte: now },
        status: { $in: ['pending', 'confirmed'] }
      })
    ]);

    const summary = {
      totalBookings,
      totalRevenue: revenueResult[0]?.totalRevenue || 0,
      upcomingBookings,
      averageRating: 4.8 // Placeholder - in real app, calculate from reviews
    };

    res.json({ summary });
  } catch (error) {
    console.error('Get booking summary error:', error);
    res.status(500).json({ error: 'Server error fetching booking summary' });
  }
});

// Update booking status (host only)
router.patch('/:id/status', authMiddleware, hostMiddleware, async (req, res) => {
  try {
    const { status } = req.body;

    if (!['pending', 'confirmed', 'cancelled', 'completed'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const booking = await Booking.findOne({ 
      _id: req.params.id,
      hostId: req.userId 
    });

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    booking.status = status;
    await booking.save();

    res.json({
      message: 'Booking status updated successfully',
      booking
    });
  } catch (error) {
    console.error('Update booking status error:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid booking ID' });
    }
    res.status(500).json({ error: 'Server error updating booking status' });
  }
});

// Cancel booking (user only, within cancellation window)
router.patch('/:id/cancel', authMiddleware, async (req, res) => {
  try {
    const { cancellationReason } = req.body;

    const booking = await Booking.findOne({ 
      _id: req.params.id,
      userId: req.userId 
    });

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({ error: 'Booking is already cancelled' });
    }

    if (booking.status === 'completed') {
      return res.status(400).json({ error: 'Cannot cancel completed booking' });
    }

    // Check if cancellation is within 24 hours of the experience
    const bookingDate = new Date(booking.selectedDate);
    const now = new Date();
    const hoursDifference = (bookingDate - now) / (1000 * 60 * 60);

    if (hoursDifference < 24) {
      return res.status(400).json({ 
        error: 'Cannot cancel booking less than 24 hours before the experience' 
      });
    }

    booking.status = 'cancelled';
    booking.cancellationReason = cancellationReason || '';
    await booking.save();

    res.json({
      message: 'Booking cancelled successfully',
      booking
    });
  } catch (error) {
    console.error('Cancel booking error:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid booking ID' });
    }
    res.status(500).json({ error: 'Server error cancelling booking' });
  }
});

// Get single booking details
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('experienceId', 'title location images price duration maxParticipants hostName')
      .populate('userId', 'name email')
      .populate('hostId', 'name email');

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    // Check if user has access to this booking
    if (booking.userId._id.toString() !== req.userId && booking.hostId._id.toString() !== req.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({ booking });
  } catch (error) {
    console.error('Get booking error:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid booking ID' });
    }
    res.status(500).json({ error: 'Server error fetching booking' });
  }
});

module.exports = router;
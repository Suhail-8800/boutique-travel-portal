import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, Users, Phone, Clock, X } from 'lucide-react';
import { motion } from 'framer-motion';
import { api } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { format } from 'date-fns';

interface Booking {
  _id: string;
  experience: {
    title: string;
    location: string;
    images: string[];
    price: number;
    hostName: string;
  };
  participants: number;
  selectedDate: string;
  specialRequests: string;
  contactInfo: {
    phone: string;
    emergencyContact: string;
  };
  status: 'pending' | 'confirmed' | 'cancelled';
  createdAt: string;
}

const MyBookings = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const response = await api.get(`/bookings/user/${user?.id}`);
      setBookings(response.data.bookings || []);
    } catch (error) {
      console.error('Failed to fetch bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const cancelBooking = async (bookingId: string) => {
    if (window.confirm('Are you sure you want to cancel this booking?')) {
      try {
        await api.patch(`/bookings/${bookingId}/cancel`);
        await fetchBookings(); // Refresh the list
      } catch (error) {
        console.error('Failed to cancel booking:', error);
        alert('Failed to cancel booking. Please try again.');
      }
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 bg-gray-50">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">My Bookings</h1>
          <p className="text-xl text-gray-600">Manage your travel experiences</p>
        </div>

        {bookings.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-24 h-24 mx-auto mb-6 bg-gray-200 rounded-full flex items-center justify-center">
              <Calendar className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-2xl font-semibold text-gray-900 mb-2">No bookings yet</h3>
            <p className="text-gray-600 mb-6">Start exploring amazing experiences to make your first booking!</p>
            <a
              href="/experiences"
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Browse Experiences
            </a>
          </div>
        ) : (
          <div className="space-y-6">
            {bookings.map((booking, index) => (
              <motion.div
                key={booking._id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="bg-white rounded-2xl shadow-lg overflow-hidden"
              >
                <div className="grid lg:grid-cols-3 gap-0">
                  {/* Image */}
                  <div className="lg:col-span-1">
                    <img
                      src={booking.experience.images?.[0] || 'https://images.pexels.com/photos/1010657/pexels-photo-1010657.jpeg'}
                      alt={booking.experience.title}
                      className="w-full h-48 lg:h-full object-cover"
                    />
                  </div>

                  {/* Content */}
                  <div className="lg:col-span-2 p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-2xl font-bold text-gray-900 mb-2">
                          {booking.experience.title}
                        </h3>
                        <div className="flex items-center text-gray-600 mb-1">
                          <MapPin className="w-4 h-4 mr-2" />
                          <span>{booking.experience.location}</span>
                        </div>
                        <div className="text-gray-600">
                          Hosted by {booking.experience.hostName}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold capitalize ${getStatusColor(booking.status)}`}>
                          {booking.status}
                        </span>
                        {booking.status !== 'cancelled' && (
                          <button
                            onClick={() => cancelBooking(booking._id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Cancel booking"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6 mb-6">
                      <div className="space-y-3">
                        <div className="flex items-center text-gray-700">
                          <Calendar className="w-5 h-5 mr-3 text-blue-600" />
                          <div>
                            <div className="font-semibold">Date</div>
                            <div className="text-sm">
                              {format(new Date(booking.selectedDate), 'EEEE, MMMM dd, yyyy')}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center text-gray-700">
                          <Users className="w-5 h-5 mr-3 text-blue-600" />
                          <div>
                            <div className="font-semibold">Participants</div>
                            <div className="text-sm">{booking.participants} {booking.participants === 1 ? 'person' : 'people'}</div>
                          </div>
                        </div>

                        <div className="flex items-center text-gray-700">
                          <Phone className="w-5 h-5 mr-3 text-blue-600" />
                          <div>
                            <div className="font-semibold">Contact</div>
                            <div className="text-sm">{booking.contactInfo.phone}</div>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="bg-gray-50 p-4 rounded-lg">
                          <div className="font-semibold text-gray-900 mb-2">Booking Details</div>
                          <div className="text-sm text-gray-600 space-y-1">
                            <div className="flex justify-between">
                              <span>Price per person:</span>
                              <span>${booking.experience.price}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Total participants:</span>
                              <span>{booking.participants}</span>
                            </div>
                            <div className="border-t pt-2 flex justify-between font-semibold text-gray-900">
                              <span>Total paid:</span>
                              <span>${booking.experience.price * booking.participants}</span>
                            </div>
                          </div>
                        </div>

                        <div className="text-sm text-gray-500">
                          <span className="font-semibold">Booked:</span> {format(new Date(booking.createdAt), 'MMM dd, yyyy')}
                        </div>
                      </div>
                    </div>

                    {booking.specialRequests && (
                      <div className="bg-blue-50 p-4 rounded-lg">
                        <div className="font-semibold text-gray-900 mb-2">Special Requests</div>
                        <div className="text-sm text-gray-700">{booking.specialRequests}</div>
                      </div>
                    )}

                    {booking.status === 'pending' && (
                      <div className="mt-4 bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
                        <div className="flex items-center space-x-2">
                          <Clock className="w-5 h-5 text-yellow-600" />
                          <div className="text-sm text-yellow-800">
                            <span className="font-semibold">Pending Confirmation</span>
                            <p>Your booking is awaiting confirmation from the host. You'll receive an email update soon.</p>
                          </div>
                        </div>
                      </div>
                    )}

                    {booking.status === 'confirmed' && (
                      <div className="mt-4 bg-green-50 border border-green-200 p-4 rounded-lg">
                        <div className="text-sm text-green-800">
                          <span className="font-semibold">Confirmed!</span> Your experience is confirmed. The host will contact you with additional details before your scheduled date.
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBookings;
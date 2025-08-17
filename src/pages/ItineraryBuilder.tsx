import React, { useState, useEffect } from 'react';
import { Plus, Calendar, MapPin, Clock, Trash2, Edit, Save } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';
import { format } from 'date-fns';

interface Activity {
  _id?: string;
  name: string;
  description: string;
  time: string;
  location: string;
}

interface Itinerary {
  _id?: string;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  activities: Activity[];
}

const ItineraryBuilder = () => {
  const { user } = useAuth();
  const [itineraries, setItineraries] = useState<Itinerary[]>([]);
  const [currentItinerary, setCurrentItinerary] = useState<Itinerary>({
    title: '',
    destination: '',
    startDate: '',
    endDate: '',
    activities: []
  });
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [newActivity, setNewActivity] = useState<Activity>({
    name: '',
    description: '',
    time: '',
    location: ''
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchItineraries();
  }, []);

  const fetchItineraries = async () => {
    try {
      const response = await api.get(`/itineraries/${user?.id}`);
      setItineraries(response.data.itineraries || []);
    } catch (error) {
      console.error('Failed to fetch itineraries:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveItinerary = async () => {
    if (!currentItinerary.title || !currentItinerary.destination) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      if (editingId) {
        await api.put(`/itineraries/${editingId}`, currentItinerary);
      } else {
        await api.post('/itineraries', currentItinerary);
      }
      
      await fetchItineraries();
      resetForm();
    } catch (error) {
      console.error('Failed to save itinerary:', error);
      alert('Failed to save itinerary');
    }
  };

  const handleDeleteItinerary = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this itinerary?')) {
      try {
        await api.delete(`/itineraries/${id}`);
        await fetchItineraries();
      } catch (error) {
        console.error('Failed to delete itinerary:', error);
      }
    }
  };

  const handleEditItinerary = (itinerary: Itinerary) => {
    setCurrentItinerary(itinerary);
    setEditingId(itinerary._id || null);
    setIsEditing(true);
  };

  const addActivity = () => {
    if (!newActivity.name || !newActivity.time) {
      alert('Please fill in activity name and time');
      return;
    }

    setCurrentItinerary(prev => ({
      ...prev,
      activities: [...prev.activities, { ...newActivity }]
    }));

    setNewActivity({
      name: '',
      description: '',
      time: '',
      location: ''
    });
    setShowForm(false);
  };

  const removeActivity = (index: number) => {
    setCurrentItinerary(prev => ({
      ...prev,
      activities: prev.activities.filter((_, i) => i !== index)
    }));
  };

  const resetForm = () => {
    setCurrentItinerary({
      title: '',
      destination: '',
      startDate: '',
      endDate: '',
      activities: []
    });
    setIsEditing(false);
    setEditingId(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">My Travel Itineraries</h1>
          <p className="text-xl text-gray-600">Plan and organize your perfect trips</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Itinerary Form */}
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              {isEditing ? 'Edit Itinerary' : 'Create New Itinerary'}
            </h2>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Trip Title *
                </label>
                <input
                  type="text"
                  value={currentItinerary.title}
                  onChange={(e) => setCurrentItinerary(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., European Adventure"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Destination *
                </label>
                <input
                  type="text"
                  value={currentItinerary.destination}
                  onChange={(e) => setCurrentItinerary(prev => ({ ...prev, destination: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., Paris, France"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={currentItinerary.startDate}
                    onChange={(e) => setCurrentItinerary(prev => ({ ...prev, startDate: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={currentItinerary.endDate}
                    onChange={(e) => setCurrentItinerary(prev => ({ ...prev, endDate: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Activities Section */}
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Activities</h3>
                  <button
                    onClick={() => setShowForm(true)}
                    className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Activity</span>
                  </button>
                </div>

                <AnimatePresence>
                  {showForm && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="bg-gray-50 p-4 rounded-lg mb-4 space-y-4"
                    >
                      <input
                        type="text"
                        placeholder="Activity name"
                        value={newActivity.name}
                        onChange={(e) => setNewActivity(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                      <textarea
                        placeholder="Description (optional)"
                        value={newActivity.description}
                        onChange={(e) => setNewActivity(prev => ({ ...prev, description: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        rows={2}
                      />
                      <div className="grid md:grid-cols-2 gap-4">
                        <input
                          type="time"
                          value={newActivity.time}
                          onChange={(e) => setNewActivity(prev => ({ ...prev, time: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                        <input
                          type="text"
                          placeholder="Location (optional)"
                          value={newActivity.location}
                          onChange={(e) => setNewActivity(prev => ({ ...prev, location: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={addActivity}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                          Add
                        </button>
                        <button
                          onClick={() => setShowForm(false)}
                          className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="space-y-3">
                  {currentItinerary.activities.map((activity, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-blue-50 p-4 rounded-lg flex items-center justify-between"
                    >
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900">{activity.name}</h4>
                        {activity.description && (
                          <p className="text-gray-600 text-sm mt-1">{activity.description}</p>
                        )}
                        <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                          <div className="flex items-center space-x-1">
                            <Clock className="w-4 h-4" />
                            <span>{activity.time}</span>
                          </div>
                          {activity.location && (
                            <div className="flex items-center space-x-1">
                              <MapPin className="w-4 h-4" />
                              <span>{activity.location}</span>
                            </div>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => removeActivity(index)}
                        className="text-red-600 hover:text-red-800 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </motion.div>
                  ))}
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={handleSaveItinerary}
                  className="flex-1 flex items-center justify-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Save className="w-5 h-5" />
                  <span>{isEditing ? 'Update Itinerary' : 'Save Itinerary'}</span>
                </button>
                {isEditing && (
                  <button
                    onClick={resetForm}
                    className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Saved Itineraries */}
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Saved Itineraries</h2>
            
            <div className="space-y-6">
              {itineraries.length === 0 ? (
                <div className="text-center py-12">
                  <Calendar className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No itineraries yet</h3>
                  <p className="text-gray-600">Create your first travel itinerary to get started!</p>
                </div>
              ) : (
                itineraries.map((itinerary) => (
                  <motion.div
                    key={itinerary._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">{itinerary.title}</h3>
                        <div className="flex items-center space-x-1 text-gray-600 mt-1">
                          <MapPin className="w-4 h-4" />
                          <span>{itinerary.destination}</span>
                        </div>
                        {itinerary.startDate && itinerary.endDate && (
                          <div className="flex items-center space-x-1 text-gray-600 mt-1">
                            <Calendar className="w-4 h-4" />
                            <span>
                              {format(new Date(itinerary.startDate), 'MMM dd')} - {format(new Date(itinerary.endDate), 'MMM dd, yyyy')}
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEditItinerary(itinerary)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteItinerary(itinerary._id!)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    
                    {itinerary.activities.length > 0 && (
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-2">Activities ({itinerary.activities.length})</h4>
                        <div className="space-y-2">
                          {itinerary.activities.slice(0, 3).map((activity, index) => (
                            <div key={index} className="bg-gray-50 p-3 rounded-lg">
                              <div className="flex items-center justify-between">
                                <span className="font-medium text-gray-900">{activity.name}</span>
                                <span className="text-sm text-gray-500">{activity.time}</span>
                              </div>
                            </div>
                          ))}
                          {itinerary.activities.length > 3 && (
                            <div className="text-sm text-gray-500 text-center py-2">
                              +{itinerary.activities.length - 3} more activities
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </motion.div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ItineraryBuilder;
import React, { useState } from 'react';
import { Play, MapPin, Camera, Clock, Eye } from 'lucide-react';
import { motion } from 'framer-motion';

interface VirtualTourItem {
  id: string;
  title: string;
  location: string;
  description: string;
  thumbnail: string;
  videoUrl: string;
  duration: string;
  category: string;
  views: number;
}

const VirtualTour = () => {
  const [selectedTour, setSelectedTour] = useState<VirtualTourItem | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('all');

  const tours: VirtualTourItem[] = [
    {
      id: '1',
      title: 'Eiffel Tower Sunset Experience',
      location: 'Paris, France',
      description: 'Experience the magic of Paris as the sun sets behind the iconic Eiffel Tower. This immersive tour takes you through the Champ de Mars and up to the tower itself.',
      thumbnail: 'https://images.pexels.com/photos/338515/pexels-photo-338515.jpeg',
      videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ', // Placeholder
      duration: '12 min',
      category: 'landmarks',
      views: 15420
    },
    {
      id: '2',
      title: 'Santorini Blue Domes Walking Tour',
      location: 'Santorini, Greece',
      description: 'Walk through the narrow streets of Oia and discover the famous blue-domed churches that make Santorini one of the most photographed destinations in the world.',
      thumbnail: 'https://images.pexels.com/photos/161815/santorini-oia-greece-water-161815.jpeg',
      videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      duration: '8 min',
      category: 'architecture',
      views: 9830
    },
    {
      id: '3',
      title: 'Tokyo Neon Nights',
      location: 'Tokyo, Japan',
      description: 'Immerse yourself in the electric energy of Tokyo at night. From Shibuya Crossing to the neon-lit streets of Shinjuku, experience the city that never sleeps.',
      thumbnail: 'https://images.pexels.com/photos/315191/pexels-photo-315191.jpeg',
      videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      duration: '15 min',
      category: 'city',
      views: 22150
    },
    {
      id: '4',
      title: 'Bali Rice Terrace Drone Journey',
      location: 'Ubud, Bali',
      description: 'Soar above the stunning Tegallalang Rice Terraces and witness the incredible landscape that has been shaped by Balinese farmers for over 1,000 years.',
      thumbnail: 'https://images.pexels.com/photos/2166553/pexels-photo-2166553.jpeg',
      videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      duration: '10 min',
      category: 'nature',
      views: 18750
    },
    {
      id: '5',
      title: 'Machu Picchu Ancient Wonder',
      location: 'Cusco, Peru',
      description: 'Explore the mysterious ruins of Machu Picchu, the ancient Incan citadel that sits high in the Andes Mountains, shrouded in clouds and mystery.',
      thumbnail: 'https://images.pexels.com/photos/259967/pexels-photo-259967.jpeg',
      videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      duration: '18 min',
      category: 'landmarks',
      views: 31200
    },
    {
      id: '6',
      title: 'Northern Lights Aurora Experience',
      location: 'Tromso, Norway',
      description: 'Witness the breathtaking Northern Lights dancing across the Arctic sky in this mesmerizing time-lapse journey through the Norwegian wilderness.',
      thumbnail: 'https://images.pexels.com/photos/1933239/pexels-photo-1933239.jpeg',
      videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      duration: '6 min',
      category: 'nature',
      views: 45680
    }
  ];

  const categories = [
    { value: 'all', label: 'All Tours' },
    { value: 'landmarks', label: 'Landmarks' },
    { value: 'nature', label: 'Nature' },
    { value: 'city', label: 'City Life' },
    { value: 'architecture', label: 'Architecture' }
  ];

  const filteredTours = selectedCategory === 'all' 
    ? tours 
    : tours.filter(tour => tour.category === selectedCategory);

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Virtual Tours</h1>
          <p className="text-xl text-gray-600">Explore the world from your home</p>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap justify-center gap-4 mb-12">
          {categories.map(category => (
            <button
              key={category.value}
              onClick={() => setSelectedCategory(category.value)}
              className={`px-6 py-3 rounded-full font-semibold transition-colors ${
                selectedCategory === category.value
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              {category.label}
            </button>
          ))}
        </div>

        {/* Video Player Modal */}
        {selectedTour && (
          <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900">{selectedTour.title}</h3>
                    <div className="flex items-center text-gray-600 mt-1">
                      <MapPin className="w-4 h-4 mr-2" />
                      <span>{selectedTour.location}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedTour(null)}
                    className="text-gray-400 hover:text-gray-600 text-2xl font-bold"
                  >
                    ×
                  </button>
                </div>
                
                <div className="aspect-video bg-gray-900 rounded-lg mb-4">
                  <iframe
                    src={selectedTour.videoUrl}
                    className="w-full h-full rounded-lg"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  ></iframe>
                </div>
                
                <p className="text-gray-600">{selectedTour.description}</p>
              </div>
            </div>
          </div>
        )}

        {/* Tours Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredTours.map((tour, index) => (
            <motion.div
              key={tour.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow group cursor-pointer"
              onClick={() => setSelectedTour(tour)}
            >
              <div className="relative">
                <img
                  src={tour.thumbnail}
                  alt={tour.title}
                  className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-black bg-opacity-40 group-hover:bg-opacity-30 transition-colors flex items-center justify-center">
                  <div className="bg-white bg-opacity-90 rounded-full p-4 group-hover:bg-opacity-100 transition-colors">
                    <Play className="w-8 h-8 text-blue-600" />
                  </div>
                </div>
                <div className="absolute top-4 right-4 bg-black bg-opacity-70 text-white px-2 py-1 rounded-lg text-sm flex items-center space-x-1">
                  <Clock className="w-3 h-3" />
                  <span>{tour.duration}</span>
                </div>
                <div className="absolute top-4 left-4 bg-blue-600 text-white px-2 py-1 rounded-lg text-xs font-semibold capitalize">
                  {tour.category}
                </div>
              </div>

              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                  {tour.title}
                </h3>
                
                <div className="flex items-center text-gray-600 mb-3">
                  <MapPin className="w-4 h-4 mr-2" />
                  <span>{tour.location}</span>
                </div>
                
                <p className="text-gray-600 mb-4 line-clamp-2">
                  {tour.description}
                </p>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center text-gray-500 text-sm">
                    <Eye className="w-4 h-4 mr-1" />
                    <span>{tour.views.toLocaleString()} views</span>
                  </div>
                  <div className="flex items-center text-blue-600 font-semibold">
                    <Camera className="w-4 h-4 mr-1" />
                    <span>Watch Now</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Empty State */}
        {filteredTours.length === 0 && (
          <div className="text-center py-16">
            <Camera className="w-24 h-24 mx-auto mb-6 text-gray-400" />
            <h3 className="text-2xl font-semibold text-gray-900 mb-2">No tours found</h3>
            <p className="text-gray-600">Try selecting a different category to see available virtual tours.</p>
          </div>
        )}

        {/* Bottom CTA */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 mt-16 text-center text-white">
          <h2 className="text-3xl font-bold mb-4">Want to Experience More?</h2>
          <p className="text-xl mb-6 text-blue-100">
            Book real experiences with our local hosts and turn these virtual previews into unforgettable memories
          </p>
          <a
            href="/experiences"
            className="inline-block px-8 py-4 bg-white text-blue-600 rounded-lg hover:bg-gray-100 transition-colors font-semibold text-lg"
          >
            Browse Real Experiences
          </a>
        </div>
      </div>
    </div>
  );
};

export default VirtualTour;
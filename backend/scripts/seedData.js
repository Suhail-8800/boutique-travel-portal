const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('../models/User');
const Experience = require('../models/Experience');
const Itinerary = require('../models/Itinerary');

const seedData = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/boutique-travel');
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Experience.deleteMany({});
    await Itinerary.deleteMany({});
    console.log('Cleared existing data');

    // Create sample users
    const hashedPassword = await bcrypt.hash('password123', 12);
    
    const users = await User.create([
      {
        name: 'Alice Johnson',
        email: 'alice@example.com',
        password: hashedPassword,
        isHost: true,
        location: 'Paris, France',
        bio: 'Local Parisian guide with 10 years of experience showing travelers the hidden gems of the City of Light.'
      },
      {
        name: 'Carlos Rodriguez',
        email: 'carlos@example.com',
        password: hashedPassword,
        isHost: true,
        location: 'Barcelona, Spain',
        bio: 'Food enthusiast and cultural guide specializing in authentic Spanish cuisine and traditions.'
      },
      {
        name: 'Yuki Tanaka',
        email: 'yuki@example.com',
        password: hashedPassword,
        isHost: true,
        location: 'Tokyo, Japan',
        bio: 'Traditional culture expert offering unique insights into Japanese arts, crafts, and spiritual practices.'
      },
      {
        name: 'Emma Smith',
        email: 'emma@example.com',
        password: hashedPassword,
        isHost: false,
        location: 'London, UK',
        bio: 'Avid traveler and photography enthusiast.'
      },
      {
        name: 'Marco Rossi',
        email: 'marco@example.com',
        password: hashedPassword,
        isHost: true,
        location: 'Rome, Italy',
        bio: 'History professor turned tour guide, passionate about sharing the ancient stories of the Eternal City.'
      }
    ]);

    console.log('Created sample users');

    // Create sample experiences
    const experiences = await Experience.create([
      {
        title: 'Secret Paris: Hidden Courtyards & Passages',
        description: 'Discover the hidden side of Paris through secret passages, covered galleries, and charming courtyards that most tourists never see. We\'ll explore the 2nd and 9th arrondissements, including the stunning Galerie Vivienne and Passage des Panoramas.',
        price: 45,
        duration: '3 hours',
        maxParticipants: 8,
        category: 'cultural',
        location: 'Paris, France',
        images: [
          'https://images.pexels.com/photos/338515/pexels-photo-338515.jpeg',
          'https://images.pexels.com/photos/1461974/pexels-photo-1461974.jpeg'
        ],
        hostId: users[0]._id,
        hostName: users[0].name,
        featured: true,
        rating: 4.9,
        reviewCount: 127
      },
      {
        title: 'Authentic Tapas & Flamenco Evening',
        description: 'Experience the soul of Barcelona through its food and music. Start with a tapas tour in the Gothic Quarter, then enjoy an intimate flamenco performance in a traditional tablao. Includes 4 tapas dishes and 3 drinks.',
        price: 75,
        duration: '4 hours',
        maxParticipants: 12,
        category: 'food',
        location: 'Barcelona, Spain',
        images: [
          'https://images.pexels.com/photos/1279330/pexels-photo-1279330.jpeg',
          'https://images.pexels.com/photos/1639565/pexels-photo-1639565.jpeg'
        ],
        hostId: users[1]._id,
        hostName: users[1].name,
        featured: true,
        rating: 4.8,
        reviewCount: 89
      },
      {
        title: 'Traditional Tea Ceremony & Zen Garden',
        description: 'Learn the ancient art of Japanese tea ceremony in a serene temple setting. Includes meditation session, traditional sweets, and visit to a carefully maintained zen garden. Perfect for those seeking cultural immersion and mindfulness.',
        price: 65,
        duration: '2.5 hours',
        maxParticipants: 6,
        category: 'cultural',
        location: 'Tokyo, Japan',
        images: [
          'https://images.pexels.com/photos/315191/pexels-photo-315191.jpeg',
          'https://images.pexels.com/photos/2187605/pexels-photo-2187605.jpeg'
        ],
        hostId: users[2]._id,
        hostName: users[2].name,
        featured: true,
        rating: 4.9,
        reviewCount: 156
      },
      {
        title: 'Underground Rome: Catacombs & Ancient Secrets',
        description: 'Explore the mysterious underground world of Rome, from early Christian catacombs to ancient Roman foundations. This exclusive tour takes you beneath the city streets to discover layers of history spanning 2,000 years.',
        price: 55,
        duration: '3.5 hours',
        maxParticipants: 10,
        category: 'history',
        location: 'Rome, Italy',
        images: [
          'https://images.pexels.com/photos/1797161/pexels-photo-1797161.jpeg',
          'https://images.pexels.com/photos/208701/pexels-photo-208701.jpeg'
        ],
        hostId: users[4]._id,
        hostName: users[4].name,
        rating: 4.7,
        reviewCount: 203
      },
      {
        title: 'Montmartre Artist Walking Tour',
        description: 'Follow in the footsteps of Picasso, Renoir, and Toulouse-Lautrec through the cobblestone streets of Montmartre. Visit artist studios, the Moulin Rouge, and end with sketching session overlooking the city from Sacré-Cœur.',
        price: 40,
        duration: '2.5 hours',
        maxParticipants: 15,
        category: 'art',
        location: 'Paris, France',
        images: [
          'https://images.pexels.com/photos/1308940/pexels-photo-1308940.jpeg',
          'https://images.pexels.com/photos/2363/france-landmark-lights-night.jpg'
        ],
        hostId: users[0]._id,
        hostName: users[0].name,
        rating: 4.6,
        reviewCount: 94
      },
      {
        title: 'Shibuya Night Food Adventure',
        description: 'Dive into Tokyo\'s incredible street food scene with a local guide. From ramen alleys to izakaya hopping, discover flavors you never knew existed. Includes 6 different food stops and explanations of Japanese culinary traditions.',
        price: 80,
        duration: '3 hours',
        maxParticipants: 8,
        category: 'food',
        location: 'Tokyo, Japan',
        images: [
          'https://images.pexels.com/photos/2613037/pexels-photo-2613037.jpeg',
          'https://images.pexels.com/photos/4253312/pexels-photo-4253312.jpeg'
        ],
        hostId: users[2]._id,
        hostName: users[2].name,
        rating: 4.8,
        reviewCount: 167
      }
    ]);

    console.log('Created sample experiences');

    // Create sample itinerary for Emma
    const itinerary = await Itinerary.create({
      title: 'European Art & Culture Tour',
      destination: 'Paris & Rome',
      startDate: new Date('2024-06-15'),
      endDate: new Date('2024-06-22'),
      activities: [
        {
          name: 'Arrive in Paris',
          description: 'Check into hotel in Marais district',
          time: '14:00',
          location: 'Charles de Gaulle Airport',
          estimatedCost: 50
        },
        {
          name: 'Louvre Museum Visit',
          description: 'Pre-booked tickets for morning visit',
          time: '09:00',
          location: 'Louvre Museum',
          estimatedCost: 17
        },
        {
          name: 'Seine River Cruise',
          description: 'Evening dinner cruise',
          time: '19:30',
          location: 'Port de la Bourdonnais',
          estimatedCost: 75
        },
        {
          name: 'Flight to Rome',
          description: 'Morning flight to continue the journey',
          time: '10:30',
          location: 'CDG Airport',
          estimatedCost: 120
        },
        {
          name: 'Colosseum & Roman Forum',
          description: 'Guided tour of ancient Rome',
          time: '15:00',
          location: 'Colosseum',
          estimatedCost: 35
        }
      ],
      userId: users[3]._id,
      isPublic: true,
      tags: ['art', 'culture', 'museums', 'history'],
      notes: 'Remember to bring comfortable walking shoes and camera!'
    });

    console.log('Created sample itinerary');

    console.log('Seed data created successfully!');
    console.log('\nSample login credentials:');
    console.log('Host (Alice): alice@example.com / password123');
    console.log('Host (Carlos): carlos@example.com / password123');
    console.log('Host (Yuki): yuki@example.com / password123');
    console.log('User (Emma): emma@example.com / password123');
    console.log('Host (Marco): marco@example.com / password123');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
# Boutique Travel Planning Portal

A full-stack web application for travel planning, experience booking, and itinerary management built with React.js, Node.js, Express, and MongoDB Atlas.

## 🌟 Features

### Frontend (React.js + TailwindCSS)
- **Home Page**: Clean, responsive UI with destination search functionality
- **Itinerary Builder**: Create, edit, and manage custom travel itineraries
- **Experience Listings**: Browse and filter local experiences with booking capabilities
- **Booking System**: Complete booking flow with form validation and confirmation
- **Host Dashboard**: Secure interface for hosts to manage their experiences
- **Virtual Tours**: Immersive preview of destinations with embedded media
- **Chat Assistant**: FAQ chatbot for instant travel advice
- **Authentication**: JWT-based user registration and login

### Backend (Node.js + Express + MongoDB)
- **RESTful API**: Complete API with proper error handling and validation
- **User Management**: Registration, authentication, and profile management
- **Experience Management**: CRUD operations for travel experiences
- **Booking System**: Complete booking lifecycle with status management
- **Itinerary Management**: Personal and public itinerary sharing
- **Security**: JWT authentication, input validation, and secure routes

## 🛠 Tech Stack

- **Frontend**: React.js, TypeScript, TailwindCSS, Framer Motion, React Router
- **Backend**: Node.js, Express.js, MongoDB Atlas, Mongoose
- **Authentication**: JSON Web Tokens (JWT)
- **Styling**: TailwindCSS with custom design system
- **Icons**: Lucide React
- **Deployment Ready**: AWS S3/CloudFront (frontend) + EC2 (backend)

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ and npm 8+
- MongoDB Atlas account
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd boutique-travel-portal
   ```

2. **Install frontend dependencies**
   ```bash
   npm install
   ```

3. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   cd ..
   ```

4. **Environment Setup**
   
   **Frontend** - Copy `.env.example` to `.env`:
   ```env
   VITE_API_URL=http://localhost:5000/api
   VITE_APP_NAME=Boutique Travel
   ```

   **Backend** - Copy `backend/.env.example` to `backend/.env`:
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/boutique-travel
   JWT_SECRET=your-super-secret-jwt-key-here
   PORT=5000
   NODE_ENV=development
   ```

5. **Start the applications**
   
   **Terminal 1 - Backend**:
   ```bash
   cd backend
   npm run dev
   ```
   
   **Terminal 2 - Frontend**:
   ```bash
   npm run dev
   ```

6. **Seed sample data** (optional)
   ```bash
   cd backend
   npm run seed
   ```

The application will be available at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

## 📖 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user profile

### Experience Endpoints
- `GET /api/experiences` - Get all experiences (with filtering)
- `GET /api/experiences/:id` - Get single experience
- `POST /api/experiences` - Create experience (hosts only)
- `PUT /api/experiences/:id` - Update experience (hosts only)
- `DELETE /api/experiences/:id` - Delete experience (hosts only)

### Booking Endpoints
- `POST /api/bookings` - Create new booking
- `GET /api/bookings/user/:userId` - Get user bookings
- `GET /api/bookings/host/:hostId` - Get host bookings
- `PATCH /api/bookings/:id/cancel` - Cancel booking

### Itinerary Endpoints
- `GET /api/itineraries/:userId` - Get user itineraries
- `POST /api/itineraries` - Create new itinerary
- `PUT /api/itineraries/:id` - Update itinerary
- `DELETE /api/itineraries/:id` - Delete itinerary

## 🎨 Design System

### Color Palette
- **Primary**: Blue (#3B82F6) - Trust and reliability
- **Secondary**: Teal (#14B8A6) - Fresh and adventurous
- **Accent**: Orange (#F97316) - Energy and warmth
- **Success**: Green (#10B981)
- **Warning**: Yellow (#F59E0B)
- **Error**: Red (#EF4444)

### Typography
- **Headings**: Font weight 700, 120% line height
- **Body**: Font weight 400, 150% line height
- **Maximum 3 font weights** for consistency

### Spacing System
- **Base unit**: 8px
- **Consistent spacing** throughout the interface
- **Proper alignment** and visual balance

## 🔐 Authentication & Security

- **JWT tokens** with 7-day expiration
- **Password hashing** with bcrypt (12 salt rounds)
- **Input validation** on both frontend and backend
- **Protected routes** for authenticated users
- **Role-based access** for hosts
- **CORS protection** and security headers

## 📱 Responsive Design

- **Mobile-first approach** with breakpoints:
  - Mobile: < 768px
  - Tablet: 768px - 1024px
  - Desktop: > 1024px
- **Touch-friendly interfaces** for mobile devices
- **Optimized layouts** for all screen sizes

## 🌐 Deployment

### Frontend (AWS S3 + CloudFront)
```bash
npm run build
# Upload dist/ folder to S3 bucket
# Configure CloudFront distribution
```

### Backend (AWS EC2)
```bash
# Install Node.js on EC2 instance
# Clone repository
# Install dependencies
# Set environment variables
# Use PM2 for process management
pm2 start server.js --name "boutique-travel-api"
```

### Database (MongoDB Atlas)
- Already cloud-hosted
- Configure connection string in environment variables
- Set up database users and network access

## 🧪 Testing

```bash
# Run frontend tests
npm test

# Run backend tests
cd backend
npm test
```

## 📁 Project Structure

```
boutique-travel-portal/
├── src/                          # Frontend source code
│   ├── components/              # Reusable React components
│   ├── pages/                   # Page components
│   ├── contexts/                # React contexts
│   ├── services/                # API service functions
│   └── styles/                  # Global styles
├── backend/                     # Backend source code
│   ├── models/                  # Mongoose models
│   ├── routes/                  # Express routes
│   ├── middleware/              # Custom middleware
│   └── scripts/                 # Utility scripts
├── public/                      # Static assets
└── docs/                        # Documentation
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes and commit: `git commit -m 'Add feature'`
4. Push to the branch: `git push origin feature-name`
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🔮 Future Enhancements

- [ ] Real-time chat between users and hosts
- [ ] Payment processing with Stripe
- [ ] Email notifications for bookings
- [ ] Review and rating system
- [ ] Advanced search with maps integration
- [ ] Mobile app development
- [ ] Multi-language support
- [ ] Social media integration

## 📞 Support

For support, email support@boutiquetravel.com or create an issue in the repository.

---

Built with ❤️ by the Boutique Travel Team
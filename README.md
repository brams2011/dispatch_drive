# 🚖 Dispatch Drive - Taxi Dispatch Platform MVP

A complete taxi dispatch platform similar to Uber, featuring passenger and driver mobile applications, real-time geolocation, and an admin dashboard.

## 📋 Features

### MVP Features
- ✅ User authentication (passengers & drivers)
- ✅ Real-time geolocation and tracking
- ✅ Driver-passenger matching algorithm
- ✅ Ride request and management
- ✅ Real-time ride tracking via WebSocket
- ✅ Basic pricing calculation
- ✅ Admin dashboard for monitoring
- ✅ Driver document validation

### Coming Soon (Phase 2)
- Payment integration (Stripe/PayPal)
- Push notifications
- Rating and review system
- Advanced analytics
- Scheduled rides
- Multi-stop rides

## 🏗️ Architecture

```
dispatch-drive/
├── backend/              # Node.js + Express + TypeScript API
├── mobile-passenger/     # React Native app for passengers
├── mobile-driver/        # React Native app for drivers
├── admin-web/           # React admin dashboard
├── shared/              # Shared types and utilities
└── docker/              # Docker configuration
```

## 🛠️ Tech Stack

**Backend:**
- Node.js + Express
- TypeScript
- PostgreSQL + PostGIS (geospatial queries)
- Redis (caching & sessions)
- Socket.io (real-time communication)
- JWT authentication

**Mobile Apps:**
- React Native (iOS & Android)
- Redux for state management
- React Navigation
- Google Maps integration

**Admin Dashboard:**
- React + TypeScript
- Material-UI
- React Query

**DevOps:**
- Docker & Docker Compose
- PostgreSQL + PostGIS
- Redis

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Docker & Docker Compose
- React Native development environment (for mobile apps)

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd dispatch-drive
```

2. Start infrastructure services (PostgreSQL + Redis)
```bash
docker-compose up -d
```

3. Install dependencies
```bash
npm run install:all
```

4. Setup environment variables
```bash
cp backend/.env.example backend/.env
# Edit backend/.env with your configuration
```

5. Run database migrations
```bash
cd backend
npm run migrate
```

6. Start development servers

**Backend API:**
```bash
npm run dev:backend
# API running on http://localhost:3000
```

**Admin Dashboard:**
```bash
npm run dev:admin
# Dashboard running on http://localhost:3001
```

**Mobile Apps:**
```bash
# Passenger app
cd mobile-passenger
npm run android  # or npm run ios

# Driver app
cd mobile-driver
npm run android  # or npm run ios
```

## 📚 API Documentation

API documentation is available at `http://localhost:3000/api-docs` when the backend is running.

### Main Endpoints

**Authentication:**
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Refresh token

**Rides:**
- `POST /api/rides` - Create ride request
- `GET /api/rides/:id` - Get ride details
- `PATCH /api/rides/:id/accept` - Accept ride (driver)
- `PATCH /api/rides/:id/start` - Start ride
- `PATCH /api/rides/:id/complete` - Complete ride

**Drivers:**
- `GET /api/drivers/nearby` - Find nearby available drivers
- `PATCH /api/drivers/status` - Update driver availability

**WebSocket Events:**
- `location:update` - Real-time location updates
- `ride:status` - Ride status changes
- `driver:found` - Driver matched to ride

## 🗄️ Database Schema

Key entities:
- **Users** - Passengers and base user info
- **Drivers** - Driver profiles and documents
- **Vehicles** - Driver vehicles information
- **Rides** - Ride requests and tracking
- **Locations** - Real-time location tracking

## 🔐 Security

- JWT-based authentication
- Password hashing with bcrypt
- Rate limiting on API endpoints
- CORS configuration
- Input validation and sanitization
- SQL injection prevention

## 📱 Mobile App Features

### Passenger App
- User registration/login
- Real-time location detection
- Address search with autocomplete
- Ride fare estimation
- Real-time driver tracking
- Ride history

### Driver App
- Driver registration with document upload
- Online/offline toggle
- Ride request notifications
- GPS navigation integration
- Earnings dashboard
- Ride history

## 🎨 Admin Dashboard

- User management (passengers & drivers)
- Driver verification and document approval
- Real-time ride monitoring
- System analytics and statistics
- Configuration management

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd admin-web
npm test
```

## 📦 Deployment

### Backend Deployment
```bash
cd backend
npm run build
npm run start:prod
```

### Environment Variables
See `.env.example` files in each project for required configuration.

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions, please open an issue in the repository.

---

**Built with ❤️ for modern taxi dispatch operations**

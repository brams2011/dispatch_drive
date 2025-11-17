# Quick Start Guide

Get your Dispatch Drive MVP up and running in minutes!

## Prerequisites

- Node.js 18+ and npm
- Docker and Docker Compose
- Git
- (Optional) React Native development environment for mobile apps

## 1. Clone and Install

```bash
git clone <repository-url>
cd dispatch-drive

# Install root dependencies
npm install
```

## 2. Start Infrastructure

Start PostgreSQL and Redis using Docker:

```bash
docker-compose up -d
```

Verify services are running:
```bash
docker-compose ps
```

You should see:
- `dispatch-postgres` (PostgreSQL + PostGIS)
- `dispatch-redis` (Redis)
- `dispatch-pgadmin` (PostgreSQL Admin UI)

Access PgAdmin at `http://localhost:5050`:
- Email: admin@dispatch.com
- Password: admin

## 3. Configure Backend

```bash
cd backend

# Copy environment file
cp .env.example .env

# Edit .env and set:
# - JWT secrets
# - Google Maps API key (optional for MVP)
# - Other configuration as needed

# Install dependencies
npm install
```

## 4. Start Backend

```bash
# Development mode with auto-reload
npm run dev
```

The API will be available at `http://localhost:3000`

Check health: `http://localhost:3000/health`

## 5. Test the API

### Register a Passenger

```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "phone": "+1234567890",
    "password": "password123",
    "role": "passenger"
  }'
```

### Register a Driver

```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Jane",
    "lastName": "Smith",
    "email": "jane@example.com",
    "phone": "+0987654321",
    "password": "password123",
    "role": "driver"
  }'
```

### Login

```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

Save the `accessToken` from the response for authenticated requests.

## 6. Start Admin Panel

```bash
cd admin-web

# Install dependencies
npm install

# Start development server
npm start
```

Access at `http://localhost:3001`

Default login (for MVP):
- Any email/password will work (implement real auth later)

## 7. Mobile Apps (Optional)

### Passenger App

```bash
cd mobile-passenger

# Install dependencies
npm install

# Start Expo
npm start

# Then:
# - Press 'a' for Android emulator
# - Press 'i' for iOS simulator (Mac only)
# - Scan QR code with Expo Go app
```

### Driver App

```bash
cd mobile-driver

# Install dependencies
npm install

# Start Expo
npm start
```

## Project URLs

- **Backend API**: http://localhost:3000
- **API Health**: http://localhost:3000/health
- **Admin Panel**: http://localhost:3001
- **PgAdmin**: http://localhost:5050
- **PostgreSQL**: localhost:5432
- **Redis**: localhost:6379

## Common Commands

### Backend

```bash
# Development
npm run dev

# Build
npm run build

# Production
npm run start:prod

# Database migrations
npm run migration:generate -- src/migrations/MigrationName
npm run migration:run
```

### Stop Services

```bash
# Stop Docker services
docker-compose down

# Remove volumes (clean database)
docker-compose down -v
```

## Testing the Complete Flow

1. **Start all services** (Docker, Backend, Admin)

2. **Create a driver** via API

3. **Set driver to online** (update status to "online")

4. **Update driver location** (to enable matching)

5. **Create a passenger** via API

6. **Request a ride** as passenger

7. **Monitor in Admin Panel** (check Dashboard)

8. **Track via WebSocket** (connect and listen for events)

## WebSocket Testing

Using JavaScript in browser console:

```javascript
const socket = io('http://localhost:3000', {
  auth: {
    token: 'your_jwt_token_here'
  }
});

socket.on('connect', () => {
  console.log('Connected!');

  // Join a ride
  socket.emit('ride:join', 'ride_id_here');

  // Listen for driver location
  socket.on('driver:location', (data) => {
    console.log('Driver location:', data);
  });
});
```

## Troubleshooting

### Database Connection Failed

```bash
# Check if PostgreSQL is running
docker-compose ps

# Restart services
docker-compose restart postgres

# Check logs
docker-compose logs postgres
```

### Port Already in Use

```bash
# Find process using port 3000
lsof -i :3000

# Kill process
kill -9 <PID>
```

### Redis Connection Error

```bash
# Restart Redis
docker-compose restart redis

# Check logs
docker-compose logs redis
```

## Next Steps

1. Configure Google Maps API key for real geolocation
2. Implement payment integration (Stripe/PayPal)
3. Add push notifications (Firebase)
4. Deploy to production
5. Implement Phase 2 features

## Development Tips

- Backend auto-reloads on file changes
- Use PgAdmin to inspect database
- Check Docker logs for errors: `docker-compose logs -f`
- API documentation: See `API_DOCUMENTATION.md`

## Support

For issues and questions, refer to:
- `README.md` - Full documentation
- `API_DOCUMENTATION.md` - API reference
- GitHub Issues - Report bugs

Happy coding! 🚀

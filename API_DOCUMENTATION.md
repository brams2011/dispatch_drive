# Dispatch Drive API Documentation

Base URL: `http://localhost:3000/api/v1`

## Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

---

## Authentication Endpoints

### Register User

**POST** `/auth/register`

Register a new user (passenger or driver).

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "phone": "+1234567890",
  "password": "password123",
  "role": "passenger"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "accessToken": "jwt_token_here",
    "refreshToken": "refresh_token_here",
    "user": {
      "id": "uuid",
      "email": "john@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "passenger"
    }
  }
}
```

### Login

**POST** `/auth/login`

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "accessToken": "jwt_token_here",
    "refreshToken": "refresh_token_here",
    "user": { ... }
  }
}
```

### Refresh Token

**POST** `/auth/refresh`

**Request Body:**
```json
{
  "refreshToken": "refresh_token_here"
}
```

### Get Profile

**GET** `/auth/profile`

Requires authentication.

### Update Profile

**PATCH** `/auth/profile`

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+1234567890"
}
```

### Change Password

**POST** `/auth/change-password`

**Request Body:**
```json
{
  "oldPassword": "old_password",
  "newPassword": "new_password"
}
```

---

## Ride Endpoints

### Create Ride

**POST** `/rides`

Create a new ride request.

**Request Body:**
```json
{
  "pickupLatitude": 40.7128,
  "pickupLongitude": -74.0060,
  "pickupAddress": "Times Square, New York, NY",
  "dropoffLatitude": 40.7589,
  "dropoffLongitude": -73.9851,
  "dropoffAddress": "Central Park, New York, NY",
  "vehicleType": "economy",
  "paymentMethod": "cash",
  "specialInstructions": "Please call when you arrive"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Ride requested successfully",
  "data": {
    "id": "ride_uuid",
    "status": "accepted",
    "estimatedPrice": 15.50,
    "estimatedDistance": 3.2,
    "estimatedDuration": 12,
    "driverId": "driver_uuid",
    "driver": {
      "user": {
        "firstName": "Jane",
        "lastName": "Smith"
      }
    }
  }
}
```

### Get Ride Details

**GET** `/rides/:id`

### Get My Rides

**GET** `/rides/my-rides?page=1&limit=20`

Get rides for the authenticated user (passenger or driver).

### Get Active Ride

**GET** `/rides/active`

Get the current active ride for the user.

### Accept Ride (Driver)

**PATCH** `/rides/:id/accept`

Driver accepts a ride request.

### Driver Arrived

**PATCH** `/rides/:id/arrived`

Driver marks arrival at pickup location.

### Start Ride

**PATCH** `/rides/:id/start`

Start the ride.

### Complete Ride

**PATCH** `/rides/:id/complete`

Complete the ride.

### Cancel Ride

**PATCH** `/rides/:id/cancel`

**Request Body:**
```json
{
  "reason": "Change of plans"
}
```

---

## Driver Endpoints

### Get Nearby Drivers

**GET** `/drivers/nearby?latitude=40.7128&longitude=-74.0060&radius=5`

Get available drivers near a location.

**Query Parameters:**
- `latitude` (required): Latitude
- `longitude` (required): Longitude
- `radius` (optional): Search radius in km (default: 5)

### Get Driver Profile

**GET** `/drivers/profile`

Requires driver authentication.

### Update Driver Profile

**PATCH** `/drivers/profile`

**Request Body:**
```json
{
  "licenseNumber": "DL12345678",
  "licenseExpiryDate": "2025-12-31"
}
```

### Update Location

**POST** `/drivers/location`

Update driver's current location.

**Request Body:**
```json
{
  "latitude": 40.7128,
  "longitude": -74.0060
}
```

### Update Status

**PATCH** `/drivers/status`

Update driver's availability status.

**Request Body:**
```json
{
  "status": "online"
}
```

**Status Values:**
- `offline`: Not accepting rides
- `online`: Available for rides
- `on_ride`: Currently on a ride
- `unavailable`: Temporarily unavailable

### Add Vehicle

**POST** `/drivers/vehicles`

**Request Body:**
```json
{
  "make": "Toyota",
  "model": "Camry",
  "year": 2020,
  "color": "Black",
  "licensePlate": "ABC123",
  "type": "economy",
  "seatingCapacity": 4
}
```

### Update Vehicle

**PATCH** `/drivers/vehicles/:vehicleId`

### Upload Document

**POST** `/drivers/documents`

**Request Body:**
```json
{
  "type": "license",
  "fileUrl": "https://example.com/documents/license.jpg",
  "fileName": "license.jpg",
  "mimeType": "image/jpeg",
  "expiryDate": "2025-12-31"
}
```

**Document Types:**
- `license`: Driver's license
- `insurance`: Insurance certificate
- `registration`: Vehicle registration
- `vehicle_photo`: Photo of vehicle
- `profile_photo`: Profile photo
- `other`: Other documents

### Get Statistics

**GET** `/drivers/statistics`

Get driver earnings and performance statistics.

---

## Admin Endpoints

### Get All Drivers

**GET** `/drivers/all?page=1&limit=20`

Requires admin authentication.

### Approve Driver

**PATCH** `/drivers/:driverId/approve`

Approve a driver for the platform.

### Reject Driver

**PATCH** `/drivers/:driverId/reject`

**Request Body:**
```json
{
  "reason": "Invalid documents"
}
```

---

## WebSocket Events

Connect to: `ws://localhost:3000`

### Authentication

Send token in connection handshake:
```javascript
const socket = io('http://localhost:3000', {
  auth: {
    token: 'your_jwt_token'
  }
});
```

### Events

#### Join Ride Room
```javascript
socket.emit('ride:join', rideId);
```

#### Leave Ride Room
```javascript
socket.emit('ride:leave', rideId);
```

#### Update Driver Location
```javascript
socket.emit('driver:location:update', {
  latitude: 40.7128,
  longitude: -74.0060,
  heading: 180,
  speed: 30,
  rideId: 'ride_uuid'
});
```

#### Listen for Driver Location
```javascript
socket.on('driver:location', (data) => {
  console.log('Driver location:', data);
});
```

#### Listen for Ride Status Changes
```javascript
socket.on('ride:status', (data) => {
  console.log('Ride status:', data);
});
```

#### Listen for New Ride (Driver)
```javascript
socket.on('ride:new', (data) => {
  console.log('New ride request:', data);
});
```

#### Listen for Driver Assigned (Passenger)
```javascript
socket.on('ride:driver:assigned', (data) => {
  console.log('Driver assigned:', data);
});
```

---

## Error Responses

All error responses follow this format:

```json
{
  "success": false,
  "message": "Error message here"
}
```

**Common HTTP Status Codes:**
- `200`: Success
- `201`: Created
- `400`: Bad Request
- `401`: Unauthorized
- `403`: Forbidden
- `404`: Not Found
- `500`: Internal Server Error

---

## Rate Limiting

- General API: 100 requests per 15 minutes
- Authentication endpoints: 5 requests per 15 minutes

---

## Pagination

List endpoints support pagination:

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20, max: 100)

**Response:**
```json
{
  "success": true,
  "data": {
    "items": [...],
    "total": 100,
    "page": 1,
    "totalPages": 5
  }
}
```

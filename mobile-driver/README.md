# Dispatch Drive - Driver App

React Native mobile application for drivers using Expo.

## Features

- Driver authentication and registration
- Document upload for verification
- Online/offline status toggle
- Background location tracking
- Receive ride requests
- Accept/reject rides
- GPS navigation to pickup/dropoff
- Earnings dashboard
- Ride history
- Rating system

## Setup

1. Install dependencies:
```bash
npm install
```

2. Configure environment:
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. Start the development server:
```bash
npm start
```

4. Run on specific platform:
```bash
npm run android  # Android
npm run ios      # iOS (requires Mac)
npm run web      # Web browser
```

## Project Structure

```
mobile-driver/
├── app/                # Expo Router pages
│   ├── (auth)/        # Authentication screens
│   ├── (tabs)/        # Main tab navigation
│   └── _layout.tsx    # Root layout
├── components/        # Reusable components
├── services/          # API and Socket.IO services
├── contexts/          # React contexts
├── hooks/             # Custom hooks
├── utils/             # Utility functions
└── constants/         # Constants and config
```

## Configuration

Update `app.json` with your Google Maps API key for both iOS and Android.

## Environment Variables

Create a `.env` file:
```
API_URL=http://localhost:3000/api/v1
SOCKET_URL=http://localhost:3000
GOOGLE_MAPS_API_KEY=your_key_here
```

## Background Location

This app requires background location permission to track the driver's location while the app is in the background.

### iOS
Background location is configured in `app.json` under `ios.infoPlist.UIBackgroundModes`.

### Android
Background location permission is configured in `app.json` under `android.permissions`.

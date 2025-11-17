// Shared types across the entire application

export type UserRole = 'passenger' | 'driver' | 'admin';

export type RideStatus =
  | 'requested'
  | 'accepted'
  | 'driver_arrived'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'failed';

export type DriverStatus = 'offline' | 'online' | 'on_ride' | 'unavailable';

export type VehicleType = 'economy' | 'comfort' | 'premium' | 'van' | 'suv';

export type PaymentMethod = 'cash' | 'card' | 'wallet';

export type PaymentStatus = 'pending' | 'completed' | 'failed' | 'refunded';

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: UserRole;
  profilePhoto?: string;
  rating: number;
  isActive: boolean;
}

export interface Driver {
  id: string;
  userId: string;
  status: DriverStatus;
  rating: number;
  totalEarnings: number;
  currentBalance: number;
  completedRides: number;
  currentLatitude?: number;
  currentLongitude?: number;
}

export interface Vehicle {
  id: string;
  make: string;
  model: string;
  year: number;
  color: string;
  licensePlate: string;
  type: VehicleType;
}

export interface Ride {
  id: string;
  passengerId: string;
  driverId?: string;
  status: RideStatus;
  pickupLatitude: number;
  pickupLongitude: number;
  pickupAddress: string;
  dropoffLatitude: number;
  dropoffLongitude: number;
  dropoffAddress: string;
  estimatedPrice: number;
  finalPrice?: number;
  estimatedDistance?: number;
  estimatedDuration?: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  createdAt: Date;
}

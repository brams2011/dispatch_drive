import axios from 'axios';
import { AppError } from '../middleware/errorHandler';

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface DistanceMatrixResult {
  distance: number; // in kilometers
  duration: number; // in minutes
}

export interface RouteResult {
  distance: number;
  duration: number;
  polyline: string;
}

export class GeolocationService {
  private googleMapsApiKey: string;
  private baseUrl = 'https://maps.googleapis.com/maps/api';

  constructor() {
    this.googleMapsApiKey = process.env.GOOGLE_MAPS_API_KEY || '';
    if (!this.googleMapsApiKey) {
      console.warn('Google Maps API key not configured. Geolocation services will use fallback.');
    }
  }

  /**
   * Calculate distance between two points using Haversine formula
   */
  calculateDistance(point1: Coordinates, point2: Coordinates): number {
    const R = 6371; // Radius of Earth in kilometers
    const dLat = this.toRad(point2.latitude - point1.latitude);
    const dLon = this.toRad(point2.longitude - point1.longitude);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(point1.latitude)) *
      Math.cos(this.toRad(point2.latitude)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;

    return parseFloat(distance.toFixed(2));
  }

  /**
   * Get distance and duration between two points using Google Maps API
   */
  async getDistanceMatrix(origin: Coordinates, destination: Coordinates): Promise<DistanceMatrixResult> {
    if (!this.googleMapsApiKey) {
      // Fallback to Haversine calculation
      const distance = this.calculateDistance(origin, destination);
      const duration = Math.ceil(distance / 0.5); // Assume 30 km/h average speed
      return { distance, duration };
    }

    try {
      const url = `${this.baseUrl}/distancematrix/json`;
      const response = await axios.get(url, {
        params: {
          origins: `${origin.latitude},${origin.longitude}`,
          destinations: `${destination.latitude},${destination.longitude}`,
          key: this.googleMapsApiKey,
          mode: 'driving'
        }
      });

      if (response.data.status !== 'OK') {
        throw new AppError('Failed to calculate distance', 500);
      }

      const element = response.data.rows[0].elements[0];

      if (element.status !== 'OK') {
        throw new AppError('Route not found', 400);
      }

      return {
        distance: parseFloat((element.distance.value / 1000).toFixed(2)), // Convert to km
        duration: Math.ceil(element.duration.value / 60) // Convert to minutes
      };
    } catch (error) {
      // Fallback to Haversine
      const distance = this.calculateDistance(origin, destination);
      const duration = Math.ceil(distance / 0.5);
      return { distance, duration };
    }
  }

  /**
   * Get route details between two points
   */
  async getRoute(origin: Coordinates, destination: Coordinates): Promise<RouteResult> {
    if (!this.googleMapsApiKey) {
      const result = await this.getDistanceMatrix(origin, destination);
      return { ...result, polyline: '' };
    }

    try {
      const url = `${this.baseUrl}/directions/json`;
      const response = await axios.get(url, {
        params: {
          origin: `${origin.latitude},${origin.longitude}`,
          destination: `${destination.latitude},${destination.longitude}`,
          key: this.googleMapsApiKey,
          mode: 'driving'
        }
      });

      if (response.data.status !== 'OK') {
        throw new AppError('Failed to get route', 500);
      }

      const route = response.data.routes[0];
      const leg = route.legs[0];

      return {
        distance: parseFloat((leg.distance.value / 1000).toFixed(2)),
        duration: Math.ceil(leg.duration.value / 60),
        polyline: route.overview_polyline.points
      };
    } catch (error) {
      const result = await this.getDistanceMatrix(origin, destination);
      return { ...result, polyline: '' };
    }
  }

  /**
   * Geocode an address to coordinates
   */
  async geocodeAddress(address: string): Promise<Coordinates> {
    if (!this.googleMapsApiKey) {
      throw new AppError('Geocoding not available without API key', 503);
    }

    try {
      const url = `${this.baseUrl}/geocode/json`;
      const response = await axios.get(url, {
        params: {
          address,
          key: this.googleMapsApiKey
        }
      });

      if (response.data.status !== 'OK' || response.data.results.length === 0) {
        throw new AppError('Address not found', 404);
      }

      const location = response.data.results[0].geometry.location;
      return {
        latitude: location.lat,
        longitude: location.lng
      };
    } catch (error) {
      throw new AppError('Failed to geocode address', 500);
    }
  }

  /**
   * Reverse geocode coordinates to address
   */
  async reverseGeocode(coordinates: Coordinates): Promise<string> {
    if (!this.googleMapsApiKey) {
      return `${coordinates.latitude}, ${coordinates.longitude}`;
    }

    try {
      const url = `${this.baseUrl}/geocode/json`;
      const response = await axios.get(url, {
        params: {
          latlng: `${coordinates.latitude},${coordinates.longitude}`,
          key: this.googleMapsApiKey
        }
      });

      if (response.data.status !== 'OK' || response.data.results.length === 0) {
        return `${coordinates.latitude}, ${coordinates.longitude}`;
      }

      return response.data.results[0].formatted_address;
    } catch (error) {
      return `${coordinates.latitude}, ${coordinates.longitude}`;
    }
  }

  private toRad(value: number): number {
    return (value * Math.PI) / 180;
  }

  /**
   * Check if a point is within a certain radius of another point
   */
  isWithinRadius(center: Coordinates, point: Coordinates, radiusKm: number): boolean {
    const distance = this.calculateDistance(center, point);
    return distance <= radiusKm;
  }
}

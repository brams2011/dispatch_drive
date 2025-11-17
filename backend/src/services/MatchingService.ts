import { AppDataSource } from '../config/database';
import { Driver } from '../entities/Driver';
import { Ride } from '../entities/Ride';
import { DriverService } from './DriverService';
import { GeolocationService } from './GeolocationService';
import { AppError } from '../middleware/errorHandler';

export interface MatchResult {
  driver: Driver;
  distance: number;
  estimatedArrivalTime: number;
}

export class MatchingService {
  private driverService = new DriverService();
  private geoService = new GeolocationService();
  private driverRepository = AppDataSource.getRepository(Driver);

  /**
   * Find the best driver for a ride request
   */
  async findBestDriver(ride: Ride): Promise<MatchResult | null> {
    const searchRadiusKm = parseFloat(process.env.DRIVER_SEARCH_RADIUS_KM || '5');

    // Get nearby available drivers
    const nearbyDrivers = await this.driverService.getNearbyDrivers(
      ride.pickupLatitude,
      ride.pickupLongitude,
      searchRadiusKm
    );

    if (nearbyDrivers.length === 0) {
      return null;
    }

    // Calculate distance and score for each driver
    const driverScores = await Promise.all(
      nearbyDrivers.map(async (driver) => {
        const distance = this.geoService.calculateDistance(
          {
            latitude: ride.pickupLatitude,
            longitude: ride.pickupLongitude
          },
          {
            latitude: driver.currentLatitude!,
            longitude: driver.currentLongitude!
          }
        );

        // Calculate score based on multiple factors
        const score = this.calculateDriverScore(driver, distance);

        return {
          driver,
          distance,
          score
        };
      })
    );

    // Sort by score (highest first)
    driverScores.sort((a, b) => b.score - a.score);

    // Select the best driver
    const bestMatch = driverScores[0];

    // Estimate arrival time (assuming 30 km/h average speed in city)
    const estimatedArrivalTime = Math.ceil((bestMatch.distance / 30) * 60); // in minutes

    return {
      driver: bestMatch.driver,
      distance: bestMatch.distance,
      estimatedArrivalTime
    };
  }

  /**
   * Calculate driver score based on multiple factors
   */
  private calculateDriverScore(driver: Driver, distance: number): number {
    let score = 100;

    // Distance factor (closer is better)
    // Reduce score by 10 points per kilometer
    score -= distance * 10;

    // Rating factor
    // Add points for high rating
    score += (driver.rating - 3) * 10; // Rating above 3 adds points

    // Acceptance rate factor
    score += (driver.acceptanceRate - 50) / 5; // Acceptance rate above 50% adds points

    // Completed rides factor (experience)
    score += Math.min(driver.completedRides / 10, 20); // Max 20 points for experience

    // Penalize for cancellations
    if (driver.completedRides > 0) {
      const cancellationRate = (driver.cancelledRides / driver.completedRides) * 100;
      score -= cancellationRate * 2;
    }

    return score;
  }

  /**
   * Find multiple candidate drivers
   */
  async findCandidateDrivers(
    ride: Ride,
    count: number = 5
  ): Promise<MatchResult[]> {
    const searchRadiusKm = parseFloat(process.env.DRIVER_SEARCH_RADIUS_KM || '5');

    const nearbyDrivers = await this.driverService.getNearbyDrivers(
      ride.pickupLatitude,
      ride.pickupLongitude,
      searchRadiusKm
    );

    if (nearbyDrivers.length === 0) {
      return [];
    }

    const candidates = await Promise.all(
      nearbyDrivers.map(async (driver) => {
        const distance = this.geoService.calculateDistance(
          {
            latitude: ride.pickupLatitude,
            longitude: ride.pickupLongitude
          },
          {
            latitude: driver.currentLatitude!,
            longitude: driver.currentLongitude!
          }
        );

        const score = this.calculateDriverScore(driver, distance);
        const estimatedArrivalTime = Math.ceil((distance / 30) * 60);

        return {
          driver,
          distance,
          estimatedArrivalTime,
          score
        };
      })
    );

    // Sort by score and return top candidates
    candidates.sort((a, b) => b.score - a.score);
    return candidates.slice(0, count).map(({ driver, distance, estimatedArrivalTime }) => ({
      driver,
      distance,
      estimatedArrivalTime
    }));
  }

  /**
   * Reserve a driver for a ride (mark as unavailable temporarily)
   */
  async reserveDriver(driverId: string): Promise<void> {
    const driver = await this.driverRepository.findOne({
      where: { id: driverId }
    });

    if (!driver) {
      throw new AppError('Driver not found', 404);
    }

    driver.isAvailable = false;
    await this.driverRepository.save(driver);
  }

  /**
   * Release a driver reservation (make available again)
   */
  async releaseDriver(driverId: string): Promise<void> {
    const driver = await this.driverRepository.findOne({
      where: { id: driverId }
    });

    if (!driver) {
      throw new AppError('Driver not found', 404);
    }

    if (driver.status === 'online') {
      driver.isAvailable = true;
      await this.driverRepository.save(driver);
    }
  }
}

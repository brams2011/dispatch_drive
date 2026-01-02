import { AppDataSource } from '../config/database';
import { Ride, RideStatus } from '../entities/Ride';
import { Driver } from '../entities/Driver';
import { VehicleType } from '../entities/Vehicle';
import { AppError } from '../middleware/errorHandler';
import { GeolocationService } from './GeolocationService';
import { PricingService } from './PricingService';
import { MatchingService } from './MatchingService';
import { In } from 'typeorm';

export interface CreateRideDTO {
  pickupLatitude: number;
  pickupLongitude: number;
  pickupAddress: string;
  dropoffLatitude: number;
  dropoffLongitude: number;
  dropoffAddress: string;
  vehicleType?: VehicleType;
  paymentMethod?: 'cash' | 'card' | 'wallet';
  specialInstructions?: string;
}

export class RideService {
  private rideRepository = AppDataSource.getRepository(Ride);
  private driverRepository = AppDataSource.getRepository(Driver);
  private geoService = new GeolocationService();
  private pricingService = new PricingService();
  private matchingService = new MatchingService();

  async createRide(passengerId: string, data: CreateRideDTO): Promise<Ride> {
    // Calculate distance and duration
    const route = await this.geoService.getDistanceMatrix(
      { latitude: data.pickupLatitude, longitude: data.pickupLongitude },
      { latitude: data.dropoffLatitude, longitude: data.dropoffLongitude }
    );

    // Calculate surge multiplier (simplified)
    const activeRidesCount = await this.getActiveRidesCount();
    const availableDriversCount = await this.getAvailableDriversCount();
    const surgeMultiplier = this.pricingService.calculateSurgeMultiplier(
      activeRidesCount,
      availableDriversCount
    );

    // Calculate price
    const pricing = this.pricingService.calculatePrice(
      route.distance,
      route.duration,
      data.vehicleType || 'economy',
      surgeMultiplier
    );

    // Create ride
    const ride = this.rideRepository.create({
      passengerId,
      pickupLatitude: data.pickupLatitude,
      pickupLongitude: data.pickupLongitude,
      pickupAddress: data.pickupAddress,
      dropoffLatitude: data.dropoffLatitude,
      dropoffLongitude: data.dropoffLongitude,
      dropoffAddress: data.dropoffAddress,
      estimatedDistance: route.distance,
      estimatedDuration: route.duration,
      estimatedPrice: pricing.totalPrice,
      surgePricing: pricing.surgePricing,
      paymentMethod: data.paymentMethod || 'cash',
      specialInstructions: data.specialInstructions,
      status: 'requested'
    });

    await this.rideRepository.save(ride);

    // Find and assign a driver
    await this.findAndAssignDriver(ride);

    return ride;
  }

  async findAndAssignDriver(ride: Ride): Promise<Ride> {
    const match = await this.matchingService.findBestDriver(ride);

    if (!match) {
      throw new AppError('No drivers available nearby', 404);
    }

    // Reserve the driver
    await this.matchingService.reserveDriver(match.driver.id);

    // Update ride with driver information
    ride.driverId = match.driver.id;
    ride.status = 'accepted';
    ride.acceptedAt = new Date();

    // Set the driver's first active vehicle (if any)
    if (match.driver.vehicles && match.driver.vehicles.length > 0) {
      const activeVehicle = match.driver.vehicles.find(v => v.isActive);
      if (activeVehicle) {
        ride.vehicleId = activeVehicle.id;
      }
    }

    await this.rideRepository.save(ride);

    // Update driver status
    match.driver.status = 'on_ride';
    match.driver.isAvailable = false;
    await this.driverRepository.save(match.driver);

    return ride;
  }

  async acceptRide(rideId: string, driverId: string): Promise<Ride> {
    const ride = await this.getRideById(rideId);

    if (ride.status !== 'requested') {
      throw new AppError('Ride is not available for acceptance', 400);
    }

    const driver = await this.driverRepository.findOne({
      where: { id: driverId },
      relations: ['vehicles']
    });

    if (!driver) {
      throw new AppError('Driver not found', 404);
    }

    ride.driverId = driverId;
    ride.status = 'accepted';
    ride.acceptedAt = new Date();

    // Assign active vehicle
    if (driver.vehicles && driver.vehicles.length > 0) {
      const activeVehicle = driver.vehicles.find(v => v.isActive);
      if (activeVehicle) {
        ride.vehicleId = activeVehicle.id;
      }
    }

    await this.rideRepository.save(ride);

    // Update driver status
    driver.status = 'on_ride';
    driver.isAvailable = false;
    await this.driverRepository.save(driver);

    return ride;
  }

  async driverArrived(rideId: string, driverId: string): Promise<Ride> {
    const ride = await this.getRideById(rideId);

    if (ride.driverId !== driverId) {
      throw new AppError('Unauthorized', 403);
    }

    if (ride.status !== 'accepted') {
      throw new AppError('Invalid ride status', 400);
    }

    ride.status = 'driver_arrived';
    ride.driverArrivedAt = new Date();

    await this.rideRepository.save(ride);
    return ride;
  }

  async startRide(rideId: string, driverId: string): Promise<Ride> {
    const ride = await this.getRideById(rideId);

    if (ride.driverId !== driverId) {
      throw new AppError('Unauthorized', 403);
    }

    if (!['accepted', 'driver_arrived'].includes(ride.status)) {
      throw new AppError('Invalid ride status', 400);
    }

    ride.status = 'in_progress';
    ride.startedAt = new Date();

    await this.rideRepository.save(ride);
    return ride;
  }

  async completeRide(rideId: string, driverId: string): Promise<Ride> {
    const ride = await this.getRideById(rideId);

    if (ride.driverId !== driverId) {
      throw new AppError('Unauthorized', 403);
    }

    if (ride.status !== 'in_progress') {
      throw new AppError('Invalid ride status', 400);
    }

    ride.status = 'completed';
    ride.completedAt = new Date();
    ride.actualDuration = ride.calculateDuration();
    ride.finalPrice = ride.estimatedPrice; // Can be adjusted based on actual distance/time
    ride.paymentStatus = 'completed';

    await this.rideRepository.save(ride);

    // Update driver status and statistics
    const driver = await this.driverRepository.findOne({
      where: { id: driverId }
    });

    if (driver) {
      driver.status = 'online';
      driver.isAvailable = true;
      driver.completedRides += 1;
      driver.totalEarnings += this.pricingService.calculateDriverEarnings(ride.finalPrice);
      await this.driverRepository.save(driver);
    }

    return ride;
  }

  async cancelRide(
    rideId: string,
    userId: string,
    role: 'passenger' | 'driver',
    reason?: string
  ): Promise<Ride> {
    const ride = await this.getRideById(rideId);

    if (!ride.canBeCancelled()) {
      throw new AppError('Ride cannot be cancelled at this stage', 400);
    }

    if (role === 'passenger' && ride.passengerId !== userId) {
      throw new AppError('Unauthorized', 403);
    }

    if (role === 'driver' && ride.driverId !== userId) {
      throw new AppError('Unauthorized', 403);
    }

    ride.status = 'cancelled';
    ride.cancelledAt = new Date();
    ride.cancelledBy = role;
    ride.cancellationReason = reason || null;

    await this.rideRepository.save(ride);

    // Update driver status if driver was assigned
    if (ride.driverId) {
      const driver = await this.driverRepository.findOne({
        where: { id: ride.driverId }
      });

      if (driver) {
        driver.status = 'online';
        driver.isAvailable = true;
        if (role === 'driver') {
          driver.cancelledRides += 1;
        }
        await this.driverRepository.save(driver);
      }
    }

    return ride;
  }

  async getRideById(rideId: string): Promise<Ride> {
    const ride = await this.rideRepository.findOne({
      where: { id: rideId },
      relations: ['passenger', 'driver', 'driver.user', 'vehicle']
    });

    if (!ride) {
      throw new AppError('Ride not found', 404);
    }

    return ride;
  }

  async getPassengerRides(passengerId: string, page: number = 1, limit: number = 20) {
    const [rides, total] = await this.rideRepository.findAndCount({
      where: { passengerId },
      relations: ['driver', 'driver.user', 'vehicle'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit
    });

    return {
      rides,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    };
  }

  async getDriverRides(driverId: string, page: number = 1, limit: number = 20) {
    const [rides, total] = await this.rideRepository.findAndCount({
      where: { driverId },
      relations: ['passenger', 'vehicle'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit
    });

    return {
      rides,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    };
  }

  async getActiveRide(userId: string, role: 'passenger' | 'driver'): Promise<Ride | null> {
    const where = role === 'passenger'
      ? { passengerId: userId }
      : { driverId: userId };

    const ride = await this.rideRepository.findOne({
      where: {
        ...where,
        status: In(['requested', 'accepted', 'driver_arrived', 'in_progress'])
      },
      relations: ['passenger', 'driver', 'driver.user', 'vehicle'],
      order: { createdAt: 'DESC' }
    });

    return ride;
  }

  private async getActiveRidesCount(): Promise<number> {
    return await this.rideRepository.count({
      where: {
        status: In(['requested', 'accepted', 'driver_arrived', 'in_progress'])
      }
    });
  }

  private async getAvailableDriversCount(): Promise<number> {
    return await this.driverRepository.count({
      where: {
        status: 'online',
        isAvailable: true,
        verificationStatus: 'approved'
      }
    });
  }
}

import { AppDataSource } from '../config/database';
import { Driver, DriverStatus } from '../entities/Driver';
import { Vehicle } from '../entities/Vehicle';
import { Document } from '../entities/Document';
import { AppError } from '../middleware/errorHandler';
import { cache } from '../config/redis';
import { In } from 'typeorm';

export interface UpdateDriverLocationDTO {
  latitude: number;
  longitude: number;
}

export interface UpdateDriverStatusDTO {
  status: DriverStatus;
}

export class DriverService {
  private driverRepository = AppDataSource.getRepository(Driver);
  private vehicleRepository = AppDataSource.getRepository(Vehicle);
  private documentRepository = AppDataSource.getRepository(Document);

  async getDriverByUserId(userId: string): Promise<Driver> {
    const driver = await this.driverRepository.findOne({
      where: { userId },
      relations: ['user', 'vehicles', 'documents']
    });

    if (!driver) {
      throw new AppError('Driver not found', 404);
    }

    return driver;
  }

  async getDriverById(driverId: string): Promise<Driver> {
    const driver = await this.driverRepository.findOne({
      where: { id: driverId },
      relations: ['user', 'vehicles']
    });

    if (!driver) {
      throw new AppError('Driver not found', 404);
    }

    return driver;
  }

  async updateDriverProfile(userId: string, data: Partial<Driver>): Promise<Driver> {
    const driver = await this.getDriverByUserId(userId);

    // Update allowed fields
    const allowedFields = ['licenseNumber', 'licenseExpiryDate'];
    allowedFields.forEach(field => {
      if (data[field as keyof Driver] !== undefined) {
        (driver as any)[field] = data[field as keyof Driver];
      }
    });

    await this.driverRepository.save(driver);
    return driver;
  }

  async updateDriverLocation(userId: string, location: UpdateDriverLocationDTO): Promise<void> {
    const driver = await this.getDriverByUserId(userId);

    driver.updateLocation(location.latitude, location.longitude);
    await this.driverRepository.save(driver);

    // Update location in Redis for fast lookups
    if (driver.status === 'online') {
      await cache.setDriverLocation(driver.id, location.latitude, location.longitude);
    }
  }

  async updateDriverStatus(userId: string, statusData: UpdateDriverStatusDTO): Promise<Driver> {
    const driver = await this.getDriverByUserId(userId);

    // Check if driver can change status
    if (statusData.status === 'online' && driver.verificationStatus !== 'approved') {
      throw new AppError('Driver must be approved before going online', 403);
    }

    const oldStatus = driver.status;
    driver.status = statusData.status;

    // Update availability based on status
    driver.isAvailable = statusData.status === 'online';

    await this.driverRepository.save(driver);

    // Update Redis location
    if (statusData.status === 'online' && driver.currentLatitude && driver.currentLongitude) {
      await cache.setDriverLocation(driver.id, driver.currentLatitude, driver.currentLongitude);
    } else if (oldStatus === 'online' && statusData.status !== 'online') {
      await cache.removeDriverLocation(driver.id);
    }

    return driver;
  }

  async getNearbyDrivers(latitude: number, longitude: number, radiusKm: number = 5): Promise<Driver[]> {
    // Get nearby driver IDs from Redis
    const driverIds = await cache.getNearbyDrivers(longitude, latitude, radiusKm);

    if (driverIds.length === 0) {
      return [];
    }

    // Fetch driver details from database
    const drivers = await this.driverRepository.find({
      where: {
        id: In(driverIds),
        status: 'online',
        isAvailable: true,
        verificationStatus: 'approved'
      },
      relations: ['user', 'vehicles']
    });

    return drivers;
  }

  async addVehicle(userId: string, vehicleData: Partial<Vehicle>): Promise<Vehicle> {
    const driver = await this.getDriverByUserId(userId);

    const vehicle = this.vehicleRepository.create({
      ...vehicleData,
      driverId: driver.id
    });

    await this.vehicleRepository.save(vehicle);
    return vehicle;
  }

  async updateVehicle(vehicleId: string, userId: string, vehicleData: Partial<Vehicle>): Promise<Vehicle> {
    const driver = await this.getDriverByUserId(userId);

    const vehicle = await this.vehicleRepository.findOne({
      where: { id: vehicleId, driverId: driver.id }
    });

    if (!vehicle) {
      throw new AppError('Vehicle not found', 404);
    }

    Object.assign(vehicle, vehicleData);
    await this.vehicleRepository.save(vehicle);

    return vehicle;
  }

  async uploadDocument(userId: string, documentData: Partial<Document>): Promise<Document> {
    const driver = await this.getDriverByUserId(userId);

    const document = this.documentRepository.create({
      ...documentData,
      driverId: driver.id
    });

    await this.documentRepository.save(document);
    return document;
  }

  async getDriverStatistics(userId: string) {
    const driver = await this.getDriverByUserId(userId);

    return {
      totalEarnings: driver.totalEarnings,
      currentBalance: driver.currentBalance,
      completedRides: driver.completedRides,
      cancelledRides: driver.cancelledRides,
      rating: driver.rating,
      totalRatings: driver.totalRatings,
      acceptanceRate: driver.acceptanceRate
    };
  }

  async getAllDrivers(page: number = 1, limit: number = 20) {
    const [drivers, total] = await this.driverRepository.findAndCount({
      relations: ['user', 'vehicles'],
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' }
    });

    return {
      drivers,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    };
  }

  async approveDriver(driverId: string): Promise<Driver> {
    const driver = await this.getDriverById(driverId);

    driver.verificationStatus = 'approved';
    driver.rejectionReason = null;

    await this.driverRepository.save(driver);
    return driver;
  }

  async rejectDriver(driverId: string, reason: string): Promise<Driver> {
    const driver = await this.getDriverById(driverId);

    driver.verificationStatus = 'rejected';
    driver.rejectionReason = reason;

    await this.driverRepository.save(driver);
    return driver;
  }
}

import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { DriverService } from '../services/DriverService';
import { asyncHandler } from '../middleware/errorHandler';

export class DriverController {
  private driverService = new DriverService();

  getProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
    const driver = await this.driverService.getDriverByUserId(req.userId!);

    res.json({
      success: true,
      data: driver
    });
  });

  updateProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
    const driver = await this.driverService.updateDriverProfile(req.userId!, req.body);

    res.json({
      success: true,
      message: 'Driver profile updated successfully',
      data: driver
    });
  });

  updateLocation = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { latitude, longitude } = req.body;
    await this.driverService.updateDriverLocation(req.userId!, { latitude, longitude });

    res.json({
      success: true,
      message: 'Location updated successfully'
    });
  });

  updateStatus = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { status } = req.body;
    const driver = await this.driverService.updateDriverStatus(req.userId!, { status });

    res.json({
      success: true,
      message: 'Status updated successfully',
      data: driver
    });
  });

  getNearbyDrivers = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { latitude, longitude, radius } = req.query;

    const drivers = await this.driverService.getNearbyDrivers(
      parseFloat(latitude as string),
      parseFloat(longitude as string),
      radius ? parseFloat(radius as string) : undefined
    );

    res.json({
      success: true,
      data: drivers
    });
  });

  addVehicle = asyncHandler(async (req: AuthRequest, res: Response) => {
    const vehicle = await this.driverService.addVehicle(req.userId!, req.body);

    res.status(201).json({
      success: true,
      message: 'Vehicle added successfully',
      data: vehicle
    });
  });

  updateVehicle = asyncHandler(async (req: AuthRequest, res: Response) => {
    const vehicle = await this.driverService.updateVehicle(
      req.params.vehicleId,
      req.userId!,
      req.body
    );

    res.json({
      success: true,
      message: 'Vehicle updated successfully',
      data: vehicle
    });
  });

  uploadDocument = asyncHandler(async (req: AuthRequest, res: Response) => {
    const document = await this.driverService.uploadDocument(req.userId!, req.body);

    res.status(201).json({
      success: true,
      message: 'Document uploaded successfully',
      data: document
    });
  });

  getStatistics = asyncHandler(async (req: AuthRequest, res: Response) => {
    const stats = await this.driverService.getDriverStatistics(req.userId!);

    res.json({
      success: true,
      data: stats
    });
  });

  // Admin endpoints
  getAllDrivers = asyncHandler(async (req: AuthRequest, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    const result = await this.driverService.getAllDrivers(page, limit);

    res.json({
      success: true,
      data: result
    });
  });

  approveDriver = asyncHandler(async (req: AuthRequest, res: Response) => {
    const driver = await this.driverService.approveDriver(req.params.driverId);

    res.json({
      success: true,
      message: 'Driver approved successfully',
      data: driver
    });
  });

  rejectDriver = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { reason } = req.body;
    const driver = await this.driverService.rejectDriver(req.params.driverId, reason);

    res.json({
      success: true,
      message: 'Driver rejected',
      data: driver
    });
  });
}

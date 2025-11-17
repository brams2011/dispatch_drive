import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { RideService } from '../services/RideService';
import { asyncHandler } from '../middleware/errorHandler';

export class RideController {
  private rideService = new RideService();

  createRide = asyncHandler(async (req: AuthRequest, res: Response) => {
    const ride = await this.rideService.createRide(req.userId!, req.body);

    res.status(201).json({
      success: true,
      message: 'Ride requested successfully',
      data: ride
    });
  });

  getRide = asyncHandler(async (req: AuthRequest, res: Response) => {
    const ride = await this.rideService.getRideById(req.params.id);

    res.json({
      success: true,
      data: ride
    });
  });

  acceptRide = asyncHandler(async (req: AuthRequest, res: Response) => {
    const driver = req.user?.driver;
    if (!driver) {
      return res.status(403).json({
        success: false,
        message: 'Driver profile not found'
      });
    }

    const ride = await this.rideService.acceptRide(req.params.id, driver.id);

    res.json({
      success: true,
      message: 'Ride accepted successfully',
      data: ride
    });
  });

  driverArrived = asyncHandler(async (req: AuthRequest, res: Response) => {
    const driver = req.user?.driver;
    if (!driver) {
      return res.status(403).json({
        success: false,
        message: 'Driver profile not found'
      });
    }

    const ride = await this.rideService.driverArrived(req.params.id, driver.id);

    res.json({
      success: true,
      message: 'Driver arrival confirmed',
      data: ride
    });
  });

  startRide = asyncHandler(async (req: AuthRequest, res: Response) => {
    const driver = req.user?.driver;
    if (!driver) {
      return res.status(403).json({
        success: false,
        message: 'Driver profile not found'
      });
    }

    const ride = await this.rideService.startRide(req.params.id, driver.id);

    res.json({
      success: true,
      message: 'Ride started successfully',
      data: ride
    });
  });

  completeRide = asyncHandler(async (req: AuthRequest, res: Response) => {
    const driver = req.user?.driver;
    if (!driver) {
      return res.status(403).json({
        success: false,
        message: 'Driver profile not found'
      });
    }

    const ride = await this.rideService.completeRide(req.params.id, driver.id);

    res.json({
      success: true,
      message: 'Ride completed successfully',
      data: ride
    });
  });

  cancelRide = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { reason } = req.body;
    const role = req.user?.role as 'passenger' | 'driver';

    const ride = await this.rideService.cancelRide(
      req.params.id,
      req.userId!,
      role,
      reason
    );

    res.json({
      success: true,
      message: 'Ride cancelled successfully',
      data: ride
    });
  });

  getMyRides = asyncHandler(async (req: AuthRequest, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    const role = req.user?.role;
    let result;

    if (role === 'driver') {
      const driver = req.user?.driver;
      if (!driver) {
        return res.status(403).json({
          success: false,
          message: 'Driver profile not found'
        });
      }
      result = await this.rideService.getDriverRides(driver.id, page, limit);
    } else {
      result = await this.rideService.getPassengerRides(req.userId!, page, limit);
    }

    res.json({
      success: true,
      data: result
    });
  });

  getActiveRide = asyncHandler(async (req: AuthRequest, res: Response) => {
    const role = req.user?.role as 'passenger' | 'driver';
    const ride = await this.rideService.getActiveRide(req.userId!, role);

    res.json({
      success: true,
      data: ride
    });
  });
}

import { Router } from 'express';
import { body, query } from 'express-validator';
import { DriverController } from '../controllers/DriverController';
import { authenticate, isDriver, requireRole } from '../middleware/auth';
import { validate } from '../middleware/validation';

const router = Router();
const driverController = new DriverController();

// All routes require authentication
router.use(authenticate);

// Public driver endpoints (for passengers to find drivers)
router.get(
  '/nearby',
  validate([
    query('latitude').isFloat().withMessage('Valid latitude is required'),
    query('longitude').isFloat().withMessage('Valid longitude is required'),
    query('radius').optional().isFloat()
  ]),
  driverController.getNearbyDrivers
);

// Driver-only routes
router.get('/profile', isDriver, driverController.getProfile);

router.patch(
  '/profile',
  isDriver,
  validate([
    body('licenseNumber').optional().trim().notEmpty(),
    body('licenseExpiryDate').optional().isISO8601()
  ]),
  driverController.updateProfile
);

router.post(
  '/location',
  isDriver,
  validate([
    body('latitude').isFloat().withMessage('Valid latitude is required'),
    body('longitude').isFloat().withMessage('Valid longitude is required')
  ]),
  driverController.updateLocation
);

router.patch(
  '/status',
  isDriver,
  validate([
    body('status')
      .isIn(['offline', 'online', 'on_ride', 'unavailable'])
      .withMessage('Invalid status')
  ]),
  driverController.updateStatus
);

router.post(
  '/vehicles',
  isDriver,
  validate([
    body('make').trim().notEmpty().withMessage('Make is required'),
    body('model').trim().notEmpty().withMessage('Model is required'),
    body('year').isInt({ min: 1990 }).withMessage('Valid year is required'),
    body('color').trim().notEmpty().withMessage('Color is required'),
    body('licensePlate').trim().notEmpty().withMessage('License plate is required'),
    body('type').isIn(['economy', 'comfort', 'premium', 'van', 'suv'])
  ]),
  driverController.addVehicle
);

router.patch(
  '/vehicles/:vehicleId',
  isDriver,
  driverController.updateVehicle
);

router.post(
  '/documents',
  isDriver,
  validate([
    body('type')
      .isIn(['license', 'insurance', 'registration', 'vehicle_photo', 'profile_photo', 'other'])
      .withMessage('Invalid document type'),
    body('fileUrl').trim().notEmpty().withMessage('File URL is required'),
    body('fileName').trim().notEmpty().withMessage('File name is required')
  ]),
  driverController.uploadDocument
);

router.get('/statistics', isDriver, driverController.getStatistics);

// Admin routes
router.get(
  '/all',
  requireRole('admin'),
  driverController.getAllDrivers
);

router.patch(
  '/:driverId/approve',
  requireRole('admin'),
  driverController.approveDriver
);

router.patch(
  '/:driverId/reject',
  requireRole('admin'),
  validate([
    body('reason').trim().notEmpty().withMessage('Rejection reason is required')
  ]),
  driverController.rejectDriver
);

export default router;

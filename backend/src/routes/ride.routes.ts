import { Router } from 'express';
import { body } from 'express-validator';
import { RideController } from '../controllers/RideController';
import { authenticate, isDriver } from '../middleware/auth';
import { validate } from '../middleware/validation';

const router = Router();
const rideController = new RideController();

// All routes require authentication
router.use(authenticate);

// Passenger routes
router.post(
  '/',
  validate([
    body('pickupLatitude').isFloat().withMessage('Valid pickup latitude is required'),
    body('pickupLongitude').isFloat().withMessage('Valid pickup longitude is required'),
    body('pickupAddress').trim().notEmpty().withMessage('Pickup address is required'),
    body('dropoffLatitude').isFloat().withMessage('Valid dropoff latitude is required'),
    body('dropoffLongitude').isFloat().withMessage('Valid dropoff longitude is required'),
    body('dropoffAddress').trim().notEmpty().withMessage('Dropoff address is required'),
    body('vehicleType').optional().isIn(['economy', 'comfort', 'premium', 'van', 'suv']),
    body('paymentMethod').optional().isIn(['cash', 'card', 'wallet'])
  ]),
  rideController.createRide
);

router.get('/my-rides', rideController.getMyRides);
router.get('/active', rideController.getActiveRide);
router.get('/:id', rideController.getRide);

router.patch(
  '/:id/cancel',
  validate([
    body('reason').optional().trim()
  ]),
  rideController.cancelRide
);

// Driver routes
router.patch('/:id/accept', isDriver, rideController.acceptRide);
router.patch('/:id/arrived', isDriver, rideController.driverArrived);
router.patch('/:id/start', isDriver, rideController.startRide);
router.patch('/:id/complete', isDriver, rideController.completeRide);

export default router;

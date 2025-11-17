import { Router } from 'express';
import authRoutes from './auth.routes';
import rideRoutes from './ride.routes';
import driverRoutes from './driver.routes';

export const apiRouter = Router();

apiRouter.use('/auth', authRoutes);
apiRouter.use('/rides', rideRoutes);
apiRouter.use('/drivers', driverRoutes);

export default apiRouter;

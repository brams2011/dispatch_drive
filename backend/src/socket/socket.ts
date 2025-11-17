import { Server as HTTPServer } from 'http';
import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { logger } from '../utils/logger';
import { AppDataSource } from '../config/database';
import { Location } from '../entities/Location';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  userRole?: string;
}

let io: Server;

export function initializeSocketIO(httpServer: HTTPServer) {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CORS_ORIGIN?.split(',') || '*',
      credentials: true
    }
  });

  // Authentication middleware
  io.use(async (socket: AuthenticatedSocket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(' ')[1];

      if (!token) {
        return next(new Error('Authentication token required'));
      }

      const jwtSecret = process.env.JWT_SECRET;
      if (!jwtSecret) {
        return next(new Error('JWT secret not configured'));
      }

      const decoded = jwt.verify(token, jwtSecret) as {
        userId: string;
        role: string;
      };

      socket.userId = decoded.userId;
      socket.userRole = decoded.role;

      next();
    } catch (error) {
      next(new Error('Invalid authentication token'));
    }
  });

  io.on('connection', (socket: AuthenticatedSocket) => {
    logger.info(`Client connected: ${socket.id}, User: ${socket.userId}`);

    // Join user to their personal room
    if (socket.userId) {
      socket.join(`user:${socket.userId}`);
      logger.info(`User ${socket.userId} joined personal room`);
    }

    // Driver location update
    socket.on('driver:location:update', async (data: {
      latitude: number;
      longitude: number;
      heading?: number;
      speed?: number;
      rideId?: string;
    }) => {
      try {
        if (socket.userRole !== 'driver') {
          socket.emit('error', { message: 'Only drivers can update location' });
          return;
        }

        const locationRepository = AppDataSource.getRepository(Location);

        // Save location to database
        const location = locationRepository.create({
          driverId: socket.userId,
          rideId: data.rideId || null,
          type: 'tracking',
          latitude: data.latitude,
          longitude: data.longitude,
          heading: data.heading || null,
          speed: data.speed || null
        });

        await locationRepository.save(location);

        // Broadcast to ride participants if rideId is provided
        if (data.rideId) {
          io.to(`ride:${data.rideId}`).emit('driver:location', {
            driverId: socket.userId,
            latitude: data.latitude,
            longitude: data.longitude,
            heading: data.heading,
            speed: data.speed,
            timestamp: new Date()
          });
        }

        logger.debug(`Driver ${socket.userId} location updated`);
      } catch (error) {
        logger.error('Error updating driver location:', error);
        socket.emit('error', { message: 'Failed to update location' });
      }
    });

    // Join ride room
    socket.on('ride:join', (rideId: string) => {
      socket.join(`ride:${rideId}`);
      logger.info(`User ${socket.userId} joined ride ${rideId}`);
      socket.emit('ride:joined', { rideId });
    });

    // Leave ride room
    socket.on('ride:leave', (rideId: string) => {
      socket.leave(`ride:${rideId}`);
      logger.info(`User ${socket.userId} left ride ${rideId}`);
      socket.emit('ride:left', { rideId });
    });

    // Ride status update (broadcast to all participants)
    socket.on('ride:status:update', (data: {
      rideId: string;
      status: string;
      message?: string;
    }) => {
      io.to(`ride:${data.rideId}`).emit('ride:status', {
        status: data.status,
        message: data.message,
        timestamp: new Date()
      });
      logger.info(`Ride ${data.rideId} status updated to ${data.status}`);
    });

    // Driver typing indicator
    socket.on('message:typing', (data: { rideId: string }) => {
      socket.to(`ride:${data.rideId}`).emit('driver:typing', {
        userId: socket.userId
      });
    });

    // Chat message
    socket.on('message:send', (data: {
      rideId: string;
      message: string;
    }) => {
      io.to(`ride:${data.rideId}`).emit('message:received', {
        userId: socket.userId,
        message: data.message,
        timestamp: new Date()
      });
    });

    // Disconnect
    socket.on('disconnect', () => {
      logger.info(`Client disconnected: ${socket.id}, User: ${socket.userId}`);
    });

    // Error handling
    socket.on('error', (error) => {
      logger.error(`Socket error for user ${socket.userId}:`, error);
    });
  });

  logger.info('Socket.IO initialized');
  return io;
}

export function getIO(): Server {
  if (!io) {
    throw new Error('Socket.IO not initialized');
  }
  return io;
}

// Helper functions to emit events from services
export function emitToUser(userId: string, event: string, data: any) {
  if (io) {
    io.to(`user:${userId}`).emit(event, data);
  }
}

export function emitToRide(rideId: string, event: string, data: any) {
  if (io) {
    io.to(`ride:${rideId}`).emit(event, data);
  }
}

export function notifyDriverAssigned(rideId: string, driverId: string, passengerId: string) {
  emitToUser(passengerId, 'ride:driver:assigned', {
    rideId,
    driverId,
    timestamp: new Date()
  });

  emitToUser(driverId, 'ride:new', {
    rideId,
    timestamp: new Date()
  });
}

export function notifyRideStatusChange(rideId: string, status: string, participants: string[]) {
  participants.forEach(userId => {
    emitToUser(userId, 'ride:status:changed', {
      rideId,
      status,
      timestamp: new Date()
    });
  });
}

import { createClient } from 'redis';
import { logger } from '../utils/logger';

export const redisClient = createClient({
  socket: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379')
  },
  password: process.env.REDIS_PASSWORD || undefined
});

redisClient.on('error', (err) => {
  logger.error('Redis Client Error:', err);
});

redisClient.on('connect', () => {
  logger.info('Redis client connected');
});

redisClient.on('ready', () => {
  logger.info('Redis client ready');
});

export async function connectRedis() {
  await redisClient.connect();
}

export async function disconnectRedis() {
  await redisClient.disconnect();
}

// Helper functions for common Redis operations
export const cache = {
  async get<T>(key: string): Promise<T | null> {
    const data = await redisClient.get(key);
    return data ? JSON.parse(data) : null;
  },

  async set(key: string, value: unknown, expireSeconds?: number): Promise<void> {
    const data = JSON.stringify(value);
    if (expireSeconds) {
      await redisClient.setEx(key, expireSeconds, data);
    } else {
      await redisClient.set(key, data);
    }
  },

  async del(key: string): Promise<void> {
    await redisClient.del(key);
  },

  async exists(key: string): Promise<boolean> {
    const result = await redisClient.exists(key);
    return result === 1;
  },

  async setDriverLocation(driverId: string, latitude: number, longitude: number): Promise<void> {
    await redisClient.geoAdd('drivers:locations', {
      longitude,
      latitude,
      member: driverId
    });
  },

  async getNearbyDrivers(longitude: number, latitude: number, radiusKm: number): Promise<string[]> {
    const results = await redisClient.geoSearch(
      'drivers:locations',
      { longitude, latitude },
      { radius: radiusKm, unit: 'km' }
    );
    return results.map(result => typeof result === 'string' ? result : result.toString());
  },

  async removeDriverLocation(driverId: string): Promise<void> {
    await redisClient.zRem('drivers:locations', driverId);
  }
};

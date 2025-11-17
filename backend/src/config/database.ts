import { DataSource } from 'typeorm';
import { User } from '../entities/User';
import { Driver } from '../entities/Driver';
import { Vehicle } from '../entities/Vehicle';
import { Ride } from '../entities/Ride';
import { Location } from '../entities/Location';
import { Document } from '../entities/Document';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USERNAME || 'dispatch_user',
  password: process.env.DB_PASSWORD || 'dispatch_password',
  database: process.env.DB_DATABASE || 'dispatch_db',
  synchronize: process.env.NODE_ENV === 'development', // Auto-sync in dev only
  logging: process.env.NODE_ENV === 'development',
  entities: [User, Driver, Vehicle, Ride, Location, Document],
  migrations: ['src/migrations/**/*.ts'],
  subscribers: [],
  extra: {
    max: 20, // Maximum pool size
    min: 2,  // Minimum pool size
  }
});

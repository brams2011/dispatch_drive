import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
  OneToMany,
  Index
} from 'typeorm';
import { User } from './User';
import { Vehicle } from './Vehicle';
import { Ride } from './Ride';
import { Document } from './Document';

export type DriverStatus = 'offline' | 'online' | 'on_ride' | 'unavailable';
export type VerificationStatus = 'pending' | 'approved' | 'rejected';

@Entity('drivers')
export class Driver {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', unique: true })
  @Index()
  userId: string;

  @OneToOne(() => User, user => user.driver)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'varchar', length: 50, unique: true })
  @Index()
  licenseNumber: string;

  @Column({ type: 'date' })
  licenseExpiryDate: Date;

  @Column({
    type: 'enum',
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  })
  verificationStatus: VerificationStatus;

  @Column({
    type: 'enum',
    enum: ['offline', 'online', 'on_ride', 'unavailable'],
    default: 'offline'
  })
  @Index()
  status: DriverStatus;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  totalEarnings: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  currentBalance: number;

  @Column({ type: 'int', default: 0 })
  completedRides: number;

  @Column({ type: 'int', default: 0 })
  cancelledRides: number;

  @Column({ type: 'decimal', precision: 3, scale: 2, default: 5.0 })
  rating: number;

  @Column({ type: 'int', default: 0 })
  totalRatings: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 100.0 })
  acceptanceRate: number;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  currentLatitude: number | null;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  currentLongitude: number | null;

  @Column({ type: 'timestamp', nullable: true })
  lastLocationUpdate: Date | null;

  @Column({ type: 'boolean', default: true })
  isAvailable: boolean;

  @Column({ type: 'text', nullable: true })
  rejectionReason: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relations
  @OneToMany(() => Vehicle, vehicle => vehicle.driver)
  vehicles: Vehicle[];

  @OneToMany(() => Ride, ride => ride.driver)
  rides: Ride[];

  @OneToMany(() => Document, document => document.driver)
  documents: Document[];

  // Methods
  updateLocation(latitude: number, longitude: number): void {
    this.currentLatitude = latitude;
    this.currentLongitude = longitude;
    this.lastLocationUpdate = new Date();
  }

  calculateRating(newRating: number): void {
    const totalPoints = this.rating * this.totalRatings + newRating;
    this.totalRatings += 1;
    this.rating = totalPoints / this.totalRatings;
  }
}

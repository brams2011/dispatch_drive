import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index
} from 'typeorm';
import { User } from './User';
import { Driver } from './Driver';
import { Vehicle } from './Vehicle';

export type RideStatus =
  | 'requested'
  | 'accepted'
  | 'driver_arrived'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'failed';

export type PaymentMethod = 'cash' | 'card' | 'wallet';
export type PaymentStatus = 'pending' | 'completed' | 'failed' | 'refunded';

@Entity('rides')
export class Ride {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  @Index()
  passengerId: string;

  @ManyToOne(() => User, user => user.ridesAsPassenger)
  @JoinColumn({ name: 'passengerId' })
  passenger: User;

  @Column({ type: 'uuid', nullable: true })
  @Index()
  driverId: string | null;

  @ManyToOne(() => Driver, driver => driver.rides)
  @JoinColumn({ name: 'driverId' })
  driver: Driver | null;

  @Column({ type: 'uuid', nullable: true })
  vehicleId: string | null;

  @ManyToOne(() => Vehicle)
  @JoinColumn({ name: 'vehicleId' })
  vehicle: Vehicle | null;

  @Column({
    type: 'enum',
    enum: ['requested', 'accepted', 'driver_arrived', 'in_progress', 'completed', 'cancelled', 'failed'],
    default: 'requested'
  })
  @Index()
  status: RideStatus;

  // Pickup location
  @Column({ type: 'decimal', precision: 10, scale: 7 })
  pickupLatitude: number;

  @Column({ type: 'decimal', precision: 10, scale: 7 })
  pickupLongitude: number;

  @Column({ type: 'varchar', length: 500 })
  pickupAddress: string;

  // Dropoff location
  @Column({ type: 'decimal', precision: 10, scale: 7 })
  dropoffLatitude: number;

  @Column({ type: 'decimal', precision: 10, scale: 7 })
  dropoffLongitude: number;

  @Column({ type: 'varchar', length: 500 })
  dropoffAddress: string;

  // Distance and duration
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  estimatedDistance: number | null; // in kilometers

  @Column({ type: 'int', nullable: true })
  estimatedDuration: number | null; // in minutes

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  actualDistance: number | null;

  @Column({ type: 'int', nullable: true })
  actualDuration: number | null;

  // Pricing
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  estimatedPrice: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  finalPrice: number | null;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  surgePricing: number;

  // Payment
  @Column({
    type: 'enum',
    enum: ['cash', 'card', 'wallet'],
    default: 'cash'
  })
  paymentMethod: PaymentMethod;

  @Column({
    type: 'enum',
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'pending'
  })
  paymentStatus: PaymentStatus;

  // Timestamps
  @Column({ type: 'timestamp', nullable: true })
  acceptedAt: Date | null;

  @Column({ type: 'timestamp', nullable: true })
  driverArrivedAt: Date | null;

  @Column({ type: 'timestamp', nullable: true })
  startedAt: Date | null;

  @Column({ type: 'timestamp', nullable: true })
  completedAt: Date | null;

  @Column({ type: 'timestamp', nullable: true })
  cancelledAt: Date | null;

  // Rating
  @Column({ type: 'int', nullable: true })
  passengerRating: number | null;

  @Column({ type: 'int', nullable: true })
  driverRating: number | null;

  @Column({ type: 'text', nullable: true })
  passengerComment: string | null;

  @Column({ type: 'text', nullable: true })
  driverComment: string | null;

  // Other
  @Column({ type: 'text', nullable: true })
  cancellationReason: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  cancelledBy: string | null; // 'passenger' or 'driver'

  @Column({ type: 'text', nullable: true })
  specialInstructions: string | null;

  @CreateDateColumn()
  @Index()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Helper methods
  calculateDuration(): number {
    if (this.startedAt && this.completedAt) {
      return Math.floor((this.completedAt.getTime() - this.startedAt.getTime()) / 60000);
    }
    return 0;
  }

  isActive(): boolean {
    return ['requested', 'accepted', 'driver_arrived', 'in_progress'].includes(this.status);
  }

  canBeCancelled(): boolean {
    return ['requested', 'accepted', 'driver_arrived'].includes(this.status);
  }
}

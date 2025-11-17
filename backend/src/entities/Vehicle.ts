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
import { Driver } from './Driver';

export type VehicleType = 'economy' | 'comfort' | 'premium' | 'van' | 'suv';

@Entity('vehicles')
export class Vehicle {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  @Index()
  driverId: string;

  @ManyToOne(() => Driver, driver => driver.vehicles)
  @JoinColumn({ name: 'driverId' })
  driver: Driver;

  @Column({ type: 'varchar', length: 50 })
  make: string;

  @Column({ type: 'varchar', length: 50 })
  model: string;

  @Column({ type: 'int' })
  year: number;

  @Column({ type: 'varchar', length: 50 })
  color: string;

  @Column({ type: 'varchar', length: 20, unique: true })
  @Index()
  licensePlate: string;

  @Column({
    type: 'enum',
    enum: ['economy', 'comfort', 'premium', 'van', 'suv'],
    default: 'economy'
  })
  type: VehicleType;

  @Column({ type: 'int', default: 4 })
  seatingCapacity: number;

  @Column({ type: 'varchar', length: 500, nullable: true })
  photo: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  insuranceNumber: string | null;

  @Column({ type: 'date', nullable: true })
  insuranceExpiryDate: Date | null;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @Column({ type: 'boolean', default: false })
  isVerified: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  get displayName(): string {
    return `${this.year} ${this.make} ${this.model}`;
  }
}

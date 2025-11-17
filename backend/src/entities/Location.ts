import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index
} from 'typeorm';

export type LocationType = 'pickup' | 'dropoff' | 'tracking';

@Entity('locations')
export class Location {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', nullable: true })
  @Index()
  rideId: string | null;

  @Column({ type: 'uuid', nullable: true })
  @Index()
  driverId: string | null;

  @Column({ type: 'uuid', nullable: true })
  @Index()
  passengerId: string | null;

  @Column({
    type: 'enum',
    enum: ['pickup', 'dropoff', 'tracking'],
    default: 'tracking'
  })
  type: LocationType;

  @Column({ type: 'decimal', precision: 10, scale: 7 })
  latitude: number;

  @Column({ type: 'decimal', precision: 10, scale: 7 })
  longitude: number;

  @Column({ type: 'varchar', length: 500, nullable: true })
  address: string | null;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  heading: number | null; // Direction in degrees (0-360)

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  speed: number | null; // Speed in km/h

  @Column({ type: 'decimal', precision: 6, scale: 2, nullable: true })
  accuracy: number | null; // Accuracy in meters

  @CreateDateColumn()
  @Index()
  timestamp: Date;

  // For PostGIS geometry type (optional, for advanced spatial queries)
  // @Column({
  //   type: 'geometry',
  //   spatialFeatureType: 'Point',
  //   srid: 4326
  // })
  // location: string;
}

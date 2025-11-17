-- Enable PostGIS extension
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create initial tables will be handled by TypeORM migrations
-- This file is for initial database setup only

-- Verify PostGIS installation
SELECT PostGIS_version();

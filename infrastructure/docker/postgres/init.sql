-- Initialize Afri-Mall databases
-- This script creates multiple databases for different services

-- Enable extensions on default postgres database
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "btree_gin";

import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env file
dotenv.config({ path: path.join(__dirname, '../../.env') });

export const config = {
  port: process.env.PORT ? parseInt(process.env.PORT) : 5000,
  jwtSecret: process.env.JWT_SECRET || 'homeserv_super_secret_jwt_key_123!',
  databaseUrl: process.env.DATABASE_URL || '',
};

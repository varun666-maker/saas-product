import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env file
dotenv.config({ path: path.join(__dirname, '../../.env') });

export const config = {
  port: process.env.PORT ? parseInt(process.env.PORT) : 5000,
  jwtSecret: process.env.JWT_SECRET || 'homeserv_super_secret_jwt_key_123!',
  databaseUrl: process.env.DATABASE_URL || '',
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET || '',
  platformFeeFlat: process.env.PLATFORM_FEE_FLAT ? parseFloat(process.env.PLATFORM_FEE_FLAT) : 25,
  platformCommissionPercent: process.env.PLATFORM_COMMISSION_PERCENT ? parseFloat(process.env.PLATFORM_COMMISSION_PERCENT) : 10,
};

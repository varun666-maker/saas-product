import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import prisma from '../services/prisma';
import { otpService } from '../services/otp.service';
import { config } from '../config';
import { UserPayload } from '../middlewares/auth.middleware';

async function validateAuthMode(role: 'customer' | 'worker', cleanPhone: string, mode?: string) {
  if (!mode) return null;
  if (role === 'customer') {
    const customer = await prisma.customer.findUnique({ where: { phone: cleanPhone } });
    if (mode === 'login' && !customer) {
      return { status: 404, message: 'Account not registered. Please sign up.' };
    }
    if (mode === 'signup' && customer) {
      return { status: 400, message: 'Account already registered. Please login.' };
    }
  } else {
    const worker = await prisma.worker.findUnique({ where: { phone: cleanPhone } });
    if (mode === 'login' && !worker) {
      return { status: 404, message: 'Account not registered. Please sign up.' };
    }
    if (mode === 'signup' && worker) {
      return { status: 400, message: 'Account already registered. Please login.' };
    }
  }
  return null;
}

export const authController = {
  /**
   * Generates and logs OTP for a given phone number
   * POST /api/auth/send-otp
   */
  async sendOtp(req: Request, res: Response, next: NextFunction) {
    try {
      const { phone, role, mode } = req.body; // role: 'customer' | 'worker', mode: 'login' | 'signup'

      if (!phone || !role || !['customer', 'worker'].includes(role)) {
        return res.status(400).json({ success: false, message: 'Phone number and valid role are required' });
      }

      const cleanPhone = phone.trim();
      const modeErr = await validateAuthMode(role, cleanPhone, mode);
      if (modeErr) {
        return res.status(modeErr.status).json({ success: false, message: modeErr.message });
      }

      const code = otpService.generateOtp(cleanPhone);
      await otpService.sendOtp(cleanPhone, code);

      return res.status(200).json({
        success: true,
        message: `OTP sent to ${cleanPhone}`
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Verifies OTP and signs JWT. Registers user automatically if they don't exist.
   * POST /api/auth/verify-otp
   */
  async verifyOtp(req: Request, res: Response, next: NextFunction) {
    try {
      const { phone, code, role, mode } = req.body;

      if (!phone || !role || !['customer', 'worker'].includes(role)) {
        return res.status(400).json({ success: false, message: 'Phone and role are required' });
      }

      const cleanPhone = phone.trim();
      const modeErr = await validateAuthMode(role, cleanPhone, mode);
      if (modeErr) {
        return res.status(modeErr.status).json({ success: false, message: modeErr.message });
      }

      const isOtpValid = otpService.verifyOtp(cleanPhone, code || '000000');

      if (!isOtpValid) {
        return res.status(400).json({ success: false, message: 'Invalid or expired verification code' });
      }

      let userId = '';
      let userObj: any = null;

      if (role === 'customer') {
        // Find or create customer
        let customer = await prisma.customer.findUnique({
          where: { phone: cleanPhone }
        });

        if (!customer) {
          customer = await prisma.customer.create({
            data: {
              name: `User ${cleanPhone.slice(-4)}`,
              phone: cleanPhone,
            }
          });
        }
        userId = customer.id;
        userObj = customer;
      } else {
        // Find or create worker
        let worker = await prisma.worker.findUnique({
          where: { phone: cleanPhone },
          include: { kycDoc: true }
        });

        if (worker && worker.status === 'SUSPENDED') {
          return res.status(403).json({ success: false, message: 'Your account has been suspended. Please contact support.' });
        }

        if (!worker) {
          worker = await prisma.worker.create({
            data: {
              name: `Worker ${cleanPhone.slice(-4)}`,
              phone: cleanPhone,
              category: 'Plumbing', // Default fallback category
              experience: 0,
            },
            include: { kycDoc: true }
          });

          // Create an associated empty Wallet for the worker
          await prisma.wallet.create({
            data: {
              workerId: worker.id,
              balance: 0.0
            }
          });
        }
        userId = worker.id;
        userObj = worker;
      }

      // Generate JWT Token
      const tokenPayload: UserPayload = {
        userId,
        phone: cleanPhone,
        role: role as 'customer' | 'worker'
      };

      const token = jwt.sign(tokenPayload, config.jwtSecret, { expiresIn: '30d' });

      return res.status(200).json({
        success: true,
        message: 'Authentication successful',
        token,
        role,
        user: userObj
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * System admin login
   * POST /api/auth/admin-login
   */
  async adminLogin(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ success: false, message: 'Email and password are required' });
      }

      const cleanEmail = email.trim().toLowerCase();
      let admin = await prisma.admin.findUnique({
        where: { email: cleanEmail }
      });

      // For initial setup/testing, if no admin exists, we create a default one
      if (!admin && cleanEmail === 'admin@homeserv.com' && password === 'admin123') {
        const passwordHash = await bcrypt.hash(password, 10);
        admin = await prisma.admin.create({
          data: {
            email: 'admin@homeserv.com',
            passwordHash,
            name: 'Jane Doe',
            role: 'SUPERADMIN'
          }
        });
      }

      if (!admin) {
        return res.status(401).json({ success: false, message: 'Invalid admin credentials' });
      }

      const isPasswordValid = await bcrypt.compare(password, admin.passwordHash);
      if (!isPasswordValid) {
        return res.status(401).json({ success: false, message: 'Invalid admin credentials' });
      }

      const tokenPayload: UserPayload = {
        userId: admin.id,
        email: admin.email,
        role: 'admin'
      };

      const token = jwt.sign(tokenPayload, config.jwtSecret, { expiresIn: '7d' });

      return res.status(200).json({
        success: true,
        message: 'Admin login successful',
        token,
        role: 'admin',
        user: {
          id: admin.id,
          email: admin.email,
          name: admin.name,
          role: admin.role
        }
      });
    } catch (error) {
      next(error);
    }
  }
};

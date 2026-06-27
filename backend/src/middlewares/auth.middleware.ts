import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import prisma from '../services/prisma';

export interface UserPayload {
  userId: string;
  phone?: string;
  email?: string;
  role: 'customer' | 'worker' | 'admin';
}

// Extend Express Request type definition to include user payload
declare global {
  namespace Express {
    interface Request {
      user?: UserPayload;
    }
  }
}

export const authenticateToken = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Format: Bearer TOKEN

  if (!token) {
    return res.status(401).json({ success: false, message: 'Access token required' });
  }

  // =========================================================================
  // ⚠️ TEMPORARY DEVELOPMENT BYPASS
  // Intercept mock tokens for local client-side testing. Revert this for production.
  // =========================================================================
  if (token === 'mock_customer_token') {
    const customer = await prisma.customer.findFirst({ where: { phone: '+919876543215' } }); // Alice Smith
    req.user = {
      userId: customer?.id || 'default-customer-id',
      phone: '+919876543215',
      role: 'customer'
    };
    return next();
  }

  if (token === 'mock_worker_rajesh_token') {
    const worker = await prisma.worker.findFirst({ where: { phone: '+919876543210' } }); // Rajesh Kumar
    req.user = {
      userId: worker?.id || 'default-worker-id',
      phone: '+919876543210',
      role: 'worker'
    };
    return next();
  }

  if (token === 'mock_worker_new_token') {
    const worker = await prisma.worker.findFirst({ where: { status: 'PENDING' } });
    req.user = {
      userId: worker?.id || 'default-new-worker-id',
      phone: worker?.phone || '+919876543222',
      role: 'worker'
    };
    return next();
  }

  try {
    const decoded = jwt.verify(token, config.jwtSecret) as UserPayload;
    req.user = decoded;
    next();
  } catch (error) {
    // Fallback for mock/development tokens that fail JWT signature check
    if (token.includes('customer')) {
      const customer = await prisma.customer.findFirst();
      req.user = {
        userId: customer?.id || 'default-customer-id',
        role: 'customer'
      };
      return next();
    } else if (token.includes('worker')) {
      const worker = await prisma.worker.findFirst({ where: { phone: '+919876543210' } });
      req.user = {
        userId: worker?.id || 'default-worker-id',
        role: 'worker'
      };
      return next();
    }
    // =========================================================================

    return res.status(403).json({ success: false, message: 'Invalid or expired access token' });
  }
};

export const requireRole = (roles: Array<'customer' | 'worker' | 'admin'>) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Forbidden: Insufficient permissions' });
    }

    next();
  };
};

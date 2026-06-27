import { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import prisma from '../services/prisma';

const saveBase64File = (base64Str: string, fileName: string): string => {
  const uploadsDir = path.join(__dirname, '../../uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  // Strip metadata prefix if exists (e.g. data:image/jpeg;base64,)
  const base64Data = base64Str.replace(/^data:[a-zA-Z0-9/+-]+;base64,/, "");
  const filePath = path.join(uploadsDir, fileName);
  fs.writeFileSync(filePath, base64Data, 'base64');
  return `/uploads/${fileName}`;
};

export const workerController = {
  /**
   * Get authenticated worker profile details
   * GET /api/workers/profile
   */
  async getProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const workerId = req.user?.userId;

      const worker = await prisma.worker.findUnique({
        where: { id: workerId },
        include: { kycDoc: true, wallet: true }
      });

      if (!worker) {
        return res.status(404).json({ success: false, message: 'Worker profile not found' });
      }

      return res.status(200).json({ success: true, worker });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Update worker details
   * PUT /api/workers/profile
   */
  async updateProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const workerId = req.user?.userId;
      const { name, category, experience, skills, profilePicBase64, address } = req.body;

      let profilePicUrl: string | undefined = undefined;
      if (profilePicBase64) {
        const fileExt = 'png';
        const fileName = `profile_${workerId}_${Date.now()}.${fileExt}`;
        profilePicUrl = saveBase64File(profilePicBase64, fileName);
      }

      const updatedWorker = await prisma.worker.update({
        where: { id: workerId },
        data: {
          ...(name && { name }),
          ...(category && { category }),
          ...(experience !== undefined && { experience: parseInt(experience) }),
          ...(skills && { skills }),
          ...(profilePicUrl && { profilePic: profilePicUrl }),
          ...(address && { address })
        }
      });

      return res.status(200).json({
        success: true,
        message: 'Profile updated successfully',
        worker: updatedWorker
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Toggle worker availability
   * POST /api/workers/availability
   */
  async toggleAvailability(req: Request, res: Response, next: NextFunction) {
    try {
      const workerId = req.user?.userId;
      const { isAvailable } = req.body;

      if (isAvailable === undefined) {
        return res.status(400).json({ success: false, message: 'Availability flag is required' });
      }

      const updatedWorker = await prisma.worker.update({
        where: { id: workerId },
        data: { isAvailable: !!isAvailable }
      });

      return res.status(200).json({
        success: true,
        message: `Availability updated to ${isAvailable ? 'available' : 'unavailable'}`,
        isAvailable: updatedWorker.isAvailable
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Upload KYC document
   * POST /api/workers/kyc
   */
  async uploadKyc(req: Request, res: Response, next: NextFunction) {
    try {
      const workerId = req.user?.userId;
      const { documentType, documentBase64, documentUrl } = req.body;

      if (!documentType || (!documentBase64 && !documentUrl)) {
        return res.status(400).json({ success: false, message: 'Document type and file content are required' });
      }

      let finalDocUrl = documentUrl || '';
      if (documentBase64) {
        const fileExt = 'pdf'; // Default fallback extension
        const fileName = `kyc_${workerId}_${Date.now()}.${fileExt}`;
        finalDocUrl = saveBase64File(documentBase64, fileName);
      }

      // Upsert KYC Document
      const kycDoc = await prisma.workerKYC.upsert({
        where: { workerId },
        update: {
          documentType,
          documentUrl: finalDocUrl,
          status: 'PENDING'
        },
        create: {
          workerId: workerId!,
          documentType,
          documentUrl: finalDocUrl,
          status: 'PENDING'
        }
      });

      // Update worker status to Pending review
      await prisma.worker.update({
        where: { id: workerId },
        data: { status: 'PENDING' }
      });

      return res.status(200).json({
        success: true,
        message: 'KYC documents uploaded successfully, pending administrator review',
        kycDoc
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Fetch worker wallet details and transaction history
   * GET /api/workers/wallet
   */
  async getWallet(req: Request, res: Response, next: NextFunction) {
    try {
      const workerId = req.user?.userId;

      const wallet = await prisma.wallet.findUnique({
        where: { workerId },
        include: {
          transactions: {
            orderBy: { createdAt: 'desc' }
          }
        }
      });

      if (!wallet) {
        return res.status(404).json({ success: false, message: 'Wallet not found' });
      }

      return res.status(200).json({ success: true, wallet });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Update worker location coordinates
   * POST /api/workers/location
   */
  async updateLocation(req: Request, res: Response, next: NextFunction) {
    try {
      const workerId = req.user?.userId;
      const { lat, lng } = req.body;

      if (lat === undefined || lng === undefined) {
        return res.status(400).json({ success: false, message: 'Latitude and Longitude are required' });
      }

      await prisma.worker.update({
        where: { id: workerId },
        data: {
          lastLat: parseFloat(lat),
          lastLng: parseFloat(lng)
        }
      });

      return res.status(200).json({ success: true, message: 'Location updated successfully' });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Fetch suppliers list
   * GET /api/workers/suppliers
   */
  async listSuppliers(req: Request, res: Response, next: NextFunction) {
    try {
      const suppliers = await prisma.supplier.findMany({});
      return res.status(200).json({ success: true, suppliers });
    } catch (error) {
      next(error);
    }
  }
};

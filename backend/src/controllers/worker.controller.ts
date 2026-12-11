import { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import prisma from '../services/prisma';
import { haversineDistanceKm } from '../utils/geo';
import { generateWorkerAIInsights } from '../services/ai.service';
import { sendNotification } from '../services/notification.service';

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
      const { name, category, experience, skills, profilePicBase64, address, serviceRadiusKm } = req.body;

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
          ...(address && { address }),
          ...(serviceRadiusKm !== undefined && { serviceRadiusKm: Math.max(0, parseInt(serviceRadiusKm)) })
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
      const { isAvailable, serviceRadiusKm } = req.body;

      if (isAvailable === undefined && serviceRadiusKm === undefined) {
        return res.status(400).json({ success: false, message: 'Availability flag or serviceRadiusKm is required' });
      }

      const updatedWorker = await prisma.worker.update({
        where: { id: workerId },
        data: {
          ...(isAvailable !== undefined && { isAvailable: !!isAvailable }),
          ...(serviceRadiusKm !== undefined && { serviceRadiusKm: Math.max(0, parseInt(serviceRadiusKm)) }),
        }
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
  },

  /**
   * Find nearby hardware/material stores using OpenStreetMap Overpass API + partner suppliers
   * GET /api/workers/nearby-stores?lat=...&lng=...&category=...
   */
  async getNearbyStores(req: Request, res: Response, next: NextFunction) {
    try {
      const workerId = req.user?.userId;
      const worker = await prisma.worker.findUnique({ where: { id: workerId } });

      const lat = parseFloat(String(req.query.lat || worker?.lastLat || 19.076));
      const lng = parseFloat(String(req.query.lng || worker?.lastLng || 72.8777));
      const category = String(req.query.category || worker?.category || 'Hardware');

      const stores: Array<{
        id: string;
        name: string;
        category: string;
        address: string;
        distanceKm: number;
        distance: string;
        discount?: string;
        phone?: string | null;
        lat: number;
        lng: number;
        isPartner: boolean;
      }> = [];

      // 1. Query OpenStreetMap Overpass API (100% free, no API key)
      try {
        const overpassQuery = `[out:json][timeout:6];(
          node["shop"~"hardware|doityourself|electrical|paint|plumbing|trade|electronics"](around:5000,${lat},${lng});
          way["shop"~"hardware|doityourself|electrical|paint|plumbing|trade|electronics"](around:5000,${lat},${lng});
        );out center 18;`;

        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 5500);
        const osmRes = await fetch('https://overpass-api.de/api/interpreter', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: `data=${encodeURIComponent(overpassQuery)}`,
          signal: controller.signal,
        });
        clearTimeout(timer);

        if (osmRes.ok) {
          const osmData: any = await osmRes.json();
          const elements = Array.isArray(osmData?.elements) ? osmData.elements : [];
          for (const el of elements) {
            const sLat = el.lat ?? el.center?.lat;
            const sLng = el.lon ?? el.center?.lon;
            if (!sLat || !sLng) continue;

            const tags = el.tags || {};
            const name = tags.name || tags.brand;
            if (!name) continue;

            const distKm = haversineDistanceKm(lat, lng, sLat, sLng);
            const shopType = tags.shop ? String(tags.shop).replace(/_/g, ' ') : category;
            const addressParts = [tags['addr:street'], tags['addr:suburb'], tags['addr:city']].filter(Boolean);

            stores.push({
              id: `osm-${el.id}`,
              name,
              category: shopType.charAt(0).toUpperCase() + shopType.slice(1),
              address: addressParts.join(', ') || 'Nearby Material Store',
              distanceKm: distKm,
              distance: `${distKm.toFixed(1)} km`,
              phone: tags.phone || tags['contact:phone'] || null,
              lat: sLat,
              lng: sLng,
              isPartner: false,
            });
          }
        }
      } catch (osmErr) {
        console.warn('[NearbyStores] Overpass lookup skipped:', osmErr);
      }

      // 2. Include Partner Suppliers from DB
      const suppliers = await prisma.supplier.findMany({});
      suppliers.forEach((s, index) => {
        const sLat = s.lat ?? lat + (index + 1) * 0.008;
        const sLng = s.lng ?? lng + (index % 2 === 0 ? 0.007 : -0.007);
        const distKm = haversineDistanceKm(lat, lng, sLat, sLng);
        stores.push({
          id: s.id,
          name: s.name,
          category: s.category,
          address: s.address || 'Verified Service Connect Partner',
          distanceKm: distKm,
          distance: `${distKm.toFixed(1)} km`,
          discount: s.discount,
          phone: s.phone || null,
          lat: sLat,
          lng: sLng,
          isPartner: true,
        });
      });

      stores.sort((a, b) => a.distanceKm - b.distanceKm);

      return res.status(200).json({
        success: true,
        center: { lat, lng },
        stores: stores.slice(0, 20),
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Withdraw available balance from worker wallet (RazorpayX Test Mode / Instant Settlement)
   * POST /api/workers/wallet/withdraw
   */
  async withdrawWallet(req: Request, res: Response, next: NextFunction) {
    try {
      const workerId = req.user?.userId;
      const { amount, payoutMethod = 'UPI' } = req.body;

      const wallet = await prisma.wallet.findUnique({ where: { workerId } });
      if (!wallet) {
        return res.status(404).json({ success: false, message: 'Wallet not found' });
      }

      const withdrawAmount = amount ? parseFloat(amount) : wallet.balance;
      if (!Number.isFinite(withdrawAmount) || withdrawAmount <= 0) {
        return res.status(400).json({ success: false, message: 'No available balance to withdraw' });
      }

      if (withdrawAmount > wallet.balance) {
        return res.status(400).json({ success: false, message: 'Insufficient wallet balance' });
      }

      const payoutRef = `pout_test_${Date.now().toString().slice(-8)}`;

      const updatedWallet = await prisma.wallet.update({
        where: { workerId },
        data: {
          balance: { decrement: withdrawAmount },
          transactions: {
            create: {
              amount: withdrawAmount,
              type: 'DEBIT',
              description: `Instant Payout via ${payoutMethod} • Ref ${payoutRef}`,
            },
          },
        },
        include: {
          transactions: { orderBy: { createdAt: 'desc' } },
        },
      });

      const io = req.app.get('io');
      if (workerId) {
        await sendNotification(io, {
          userId: workerId,
          role: 'WORKER',
          type: 'STATUS_CHANGE',
          title: 'Payout Processed',
          message: `₹${withdrawAmount.toLocaleString()} sent via ${payoutMethod} (Ref ${payoutRef}).`,
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Withdrawal processed successfully',
        payoutRef,
        wallet: updatedWallet,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Real AI-powered earnings & performance insights for workers
   * GET /api/workers/insights
   */
  async getInsights(req: Request, res: Response, next: NextFunction) {
    try {
      const workerId = req.user?.userId;
      const worker = await prisma.worker.findUnique({
        where: { id: workerId },
        include: {
          wallet: {
            include: {
              transactions: { orderBy: { createdAt: 'desc' } },
            },
          },
        },
      });

      if (!worker) {
        return res.status(404).json({ success: false, message: 'Worker not found' });
      }

      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const txns = worker.wallet?.transactions || [];
      const monthlyEarnings = txns
        .filter((t) => t.type === 'CREDIT' && new Date(t.createdAt) >= thirtyDaysAgo)
        .reduce((sum, t) => sum + t.amount, 0);

      const openJobsCount = await prisma.job.count({
        where: {
          status: 'OPEN',
          categoryName: { equals: worker.category, mode: 'insensitive' },
        },
      });

      const projectedMonthly = Math.max(
        Math.round(monthlyEarnings * 1.2),
        openJobsCount * 650 + worker.completedJobs * 450,
        15000
      );

      const insights = await generateWorkerAIInsights({
        category: worker.category,
        completedJobs: worker.completedJobs,
        rating: worker.rating,
        monthlyEarnings,
        openJobsCount,
      });

      return res.status(200).json({
        success: true,
        metrics: {
          completedJobs: worker.completedJobs,
          rating: worker.rating || 4.8,
          monthlyEarnings,
          projectedMonthly,
          openJobsCount,
          walletBalance: worker.wallet?.balance || 0,
        },
        insights,
      });
    } catch (error) {
      next(error);
    }
  }
};

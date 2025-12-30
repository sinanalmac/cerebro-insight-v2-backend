import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import logger from '../utils/logger';

const prisma = new PrismaClient();

// Submit feedback (public endpoint, requires API key)
export const submitFeedback = async (req: Request, res: Response): Promise<void> => {
  try {
    // Accept API key from headers OR body (for sendBeacon compatibility)
    const apiKey = (req.headers['x-api-key'] as string) || req.body.apiKey;

    if (!apiKey) {
      res.status(401).json({
        success: false,
        error: 'API key required',
      });
      return;
    }

    // Find site by API key
    const site = await prisma.site.findUnique({
      where: { apiKey },
    });

    if (!site) {
      res.status(401).json({
        success: false,
        error: 'Invalid API key',
      });
      return;
    }

    const {
      rating,
      message,
      visitorId,
      pageUrl,
      userAgent,
      ipAddress,
    } = req.body;

    // Validate required fields
    if (!message || !message.trim()) {
      res.status(400).json({
        success: false,
        error: 'Message is required',
      });
      return;
    }

    // Create feedback
    const feedback = await prisma.feedback.create({
      data: {
        siteId: site.id,
        visitorId: visitorId || null,
        rating: rating ? parseInt(rating) : null,
        message: message.trim(),
        pageUrl: pageUrl || null,
        userAgent: userAgent || req.headers['user-agent'] || null,
        ipAddress: ipAddress || req.ip || null,
      },
    });

    logger.info(`Feedback submitted for site ${site.domain}`);

    res.status(201).json({
      success: true,
      data: {
        feedbackId: feedback.id.toString(),
      },
    });
  } catch (error: any) {
    logger.error(`Submit feedback error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: 'Failed to submit feedback',
    });
  }
};

// Get feedbacks for a site (authenticated endpoint)
export const getFeedbacks = async (req: Request, res: Response): Promise<void> => {
  try {
    const { siteId } = req.params;
    const { startDate, endDate, rating } = req.query;

    // Build where clause
    const where: any = {
      siteId: parseInt(siteId),
    };

    // Date range filter
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate as string);
      if (endDate) where.createdAt.lte = new Date(endDate as string);
    }

    // Rating filter
    if (rating) {
      where.rating = parseInt(rating as string);
    }

    // Get feedbacks
    const feedbacks = await prisma.feedback.findMany({
      where,
      orderBy: {
        createdAt: 'desc',
      },
      select: {
        id: true,
        visitorId: true,
        rating: true,
        message: true,
        pageUrl: true,
        createdAt: true,
      },
    });

    // Get stats
    const totalCount = await prisma.feedback.count({ where });

    const avgRating = await prisma.feedback.aggregate({
      where: {
        siteId: parseInt(siteId),
        rating: { not: null },
      },
      _avg: {
        rating: true,
      },
    });

    const ratingDistribution = await prisma.feedback.groupBy({
      by: ['rating'],
      where: {
        siteId: parseInt(siteId),
        rating: { not: null },
      },
      _count: true,
    });

    res.json({
      success: true,
      data: {
        feedbacks,
        stats: {
          total: totalCount,
          averageRating: avgRating._avg.rating || 0,
          ratingDistribution: ratingDistribution.map((item) => ({
            rating: item.rating,
            count: item._count,
          })),
        },
      },
    });
  } catch (error: any) {
    logger.error(`Get feedbacks error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: 'Failed to get feedbacks',
    });
  }
};

// Get single feedback (authenticated endpoint)
export const getFeedback = async (req: Request, res: Response): Promise<void> => {
  try {
    const { feedbackId } = req.params;

    const feedback = await prisma.feedback.findUnique({
      where: {
        id: parseInt(feedbackId),
      },
      include: {
        site: {
          select: {
            domain: true,
          },
        },
      },
    });

    if (!feedback) {
      res.status(404).json({
        success: false,
        error: 'Feedback not found',
      });
      return;
    }

    res.json({
      success: true,
      data: feedback,
    });
  } catch (error: any) {
    logger.error(`Get feedback error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: 'Failed to get feedback',
    });
  }
};

// Delete feedback (authenticated endpoint)
export const deleteFeedback = async (req: Request, res: Response): Promise<void> => {
  try {
    const { feedbackId } = req.params;

    await prisma.feedback.delete({
      where: {
        id: parseInt(feedbackId),
      },
    });

    logger.info(`Feedback ${feedbackId} deleted`);

    res.json({
      success: true,
      message: 'Feedback deleted successfully',
    });
  } catch (error: any) {
    logger.error(`Delete feedback error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: 'Failed to delete feedback',
    });
  }
};

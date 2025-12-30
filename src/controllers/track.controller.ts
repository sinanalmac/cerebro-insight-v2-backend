import { Request, Response } from 'express';
import { PrismaClient, EventType } from '@prisma/client';
import logger from '../utils/logger';

const prisma = new PrismaClient();

export const trackEvent = async (req: Request, res: Response): Promise<void> => {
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
      eventType = 'pageview',
      visitorId,
      sessionId,
      pageUrl,
      pageTitle,
      referrerUrl,
      userAgent,
      ipAddress,
      country,
      city,
      deviceType,
      browser,
      os,
      screenResolution,
      viewportSize,
      pageLoadTime,
      scrollDepth,
      scrollPercentage,
      customData,
      elementSelector,
      elementText,
      elementPosition,
      clickX,
      clickY,
      formData,
    } = req.body;

    // Create event
    const event = await prisma.event.create({
      data: {
        siteId: site.id,
        visitorId,
        sessionId,
        eventType: eventType as EventType,
        pageUrl,
        pageTitle,
        referrerUrl,
        userAgent: userAgent || req.headers['user-agent'],
        ipAddress: ipAddress || req.ip,
        country,
        city,
        deviceType: deviceType || null,
        browser,
        os,
        screenResolution,
        viewportSize,
        pageLoadTime,
        scrollDepth,
        scrollPercentage,
        customData: customData || null,
        elementSelector,
        elementText,
        elementPosition,
        clickX,
        clickY,
        formData: formData || null,
      },
    });

    logger.info(`Event tracked: ${eventType} for site ${site.domain}`);

    res.status(201).json({
      success: true,
      data: {
        eventId: event.id.toString(),
      },
    });
  } catch (error: any) {
    logger.error(`Track event error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: 'Failed to track event',
    });
  }
};

// Helper function to extract device type from user agent
const getDeviceType = (userAgent: string | null): string => {
  if (!userAgent) return 'Unknown';
  const ua = userAgent.toLowerCase();
  if (/(tablet|ipad|playbook|silk)|(android(?!.*mobile))/i.test(ua)) return 'Tablet';
  if (/mobile|iphone|ipod|blackberry|iemobile|opera mini/i.test(ua)) return 'Mobile';
  return 'Desktop';
};

// Helper function to extract browser from user agent
const getBrowserName = (userAgent: string | null): string => {
  if (!userAgent) return 'Unknown';
  const ua = userAgent.toLowerCase();
  if (ua.includes('edg/')) return 'Edge';
  if (ua.includes('chrome') && !ua.includes('edg')) return 'Chrome';
  if (ua.includes('safari') && !ua.includes('chrome')) return 'Safari';
  if (ua.includes('firefox')) return 'Firefox';
  if (ua.includes('opera') || ua.includes('opr/')) return 'Opera';
  if (ua.includes('trident') || ua.includes('msie')) return 'Internet Explorer';
  return 'Other';
};

export const getAnalytics = async (req: Request, res: Response): Promise<void> => {
  try {
    const { siteId } = req.params;
    const { startDate, endDate } = req.query;

    // Build where clause
    const where: any = {
      siteId: parseInt(siteId),
    };

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate as string);
      if (endDate) where.createdAt.lte = new Date(endDate as string);
    }

    // Get total events
    const totalEvents = await prisma.event.count({ where });

    // Get events by type
    const eventsByType = await prisma.event.groupBy({
      by: ['eventType'],
      where,
      _count: true,
    });

    // Get unique visitors
    const uniqueVisitors = await prisma.event.findMany({
      where,
      select: { visitorId: true },
      distinct: ['visitorId'],
    });

    // Get page views
    const pageViews = await prisma.event.groupBy({
      by: ['pageUrl'],
      where: {
        ...where,
        eventType: 'pageview',
      },
      _count: true,
      orderBy: {
        _count: {
          pageUrl: 'desc',
        },
      },
      take: 10,
    });

    res.json({
      success: true,
      data: {
        totalEvents,
        uniqueVisitors: uniqueVisitors.length,
        eventsByType: eventsByType.map((item) => ({
          type: item.eventType,
          count: item._count,
        })),
        topPages: pageViews.map((item) => ({
          url: item.pageUrl,
          views: item._count,
        })),
      },
    });
  } catch (error: any) {
    logger.error(`Get analytics error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: 'Failed to get analytics',
    });
  }
};

export const getPageStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const { siteId } = req.params;
    const { startDate, endDate } = req.query;

    const where: any = {
      siteId: parseInt(siteId),
      eventType: 'pageview',
    };

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate as string);
      if (endDate) where.createdAt.lte = new Date(endDate as string);
    }

    // Get page statistics with unique visitors
    const pageViews = await prisma.event.groupBy({
      by: ['pageUrl', 'pageTitle'],
      where,
      _count: true,
      orderBy: {
        _count: {
          pageUrl: 'desc',
        },
      },
    });

    const pagesWithStats = await Promise.all(
      pageViews.map(async (page) => {
        const uniqueVisitors = await prisma.event.findMany({
          where: {
            ...where,
            pageUrl: page.pageUrl,
          },
          select: { visitorId: true },
          distinct: ['visitorId'],
        });

        return {
          url: page.pageUrl,
          title: page.pageTitle,
          views: page._count,
          uniqueVisitors: uniqueVisitors.length,
        };
      })
    );

    res.json({
      success: true,
      data: {
        pages: pagesWithStats,
      },
    });
  } catch (error: any) {
    logger.error(`Get page stats error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: 'Failed to get page statistics',
    });
  }
};

export const getDeviceStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const { siteId } = req.params;
    const { startDate, endDate } = req.query;

    const where: any = {
      siteId: parseInt(siteId),
    };

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate as string);
      if (endDate) where.createdAt.lte = new Date(endDate as string);
    }

    // Get all events with user agents
    const events = await prisma.event.findMany({
      where,
      select: { userAgent: true },
    });

    // Count by device type
    const deviceCounts: Record<string, number> = {};
    events.forEach((event) => {
      const device = getDeviceType(event.userAgent);
      deviceCounts[device] = (deviceCounts[device] || 0) + 1;
    });

    const devices = Object.entries(deviceCounts).map(([device, count]) => ({
      device,
      count,
      percentage: ((count / events.length) * 100).toFixed(2),
    }));

    res.json({
      success: true,
      data: {
        devices,
        total: events.length,
      },
    });
  } catch (error: any) {
    logger.error(`Get device stats error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: 'Failed to get device statistics',
    });
  }
};

export const getBrowserStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const { siteId } = req.params;
    const { startDate, endDate } = req.query;

    const where: any = {
      siteId: parseInt(siteId),
    };

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate as string);
      if (endDate) where.createdAt.lte = new Date(endDate as string);
    }

    // Get all events with user agents
    const events = await prisma.event.findMany({
      where,
      select: { userAgent: true },
    });

    // Count by browser
    const browserCounts: Record<string, number> = {};
    events.forEach((event) => {
      const browser = getBrowserName(event.userAgent);
      browserCounts[browser] = (browserCounts[browser] || 0) + 1;
    });

    const browsers = Object.entries(browserCounts).map(([browser, count]) => ({
      browser,
      count,
      percentage: ((count / events.length) * 100).toFixed(2),
    }));

    res.json({
      success: true,
      data: {
        browsers,
        total: events.length,
      },
    });
  } catch (error: any) {
    logger.error(`Get browser stats error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: 'Failed to get browser statistics',
    });
  }
};

export const getReferrerStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const { siteId } = req.params;
    const { startDate, endDate } = req.query;

    const where: any = {
      siteId: parseInt(siteId),
      referrerUrl: {
        not: null,
      },
    };

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate as string);
      if (endDate) where.createdAt.lte = new Date(endDate as string);
    }

    // Get referrers
    const referrers = await prisma.event.groupBy({
      by: ['referrerUrl'],
      where,
      _count: true,
      orderBy: {
        _count: {
          referrerUrl: 'desc',
        },
      },
      take: 20,
    });

    // Get direct traffic count
    const directTraffic = await prisma.event.count({
      where: {
        siteId: parseInt(siteId),
        referrerUrl: null,
        ...(startDate || endDate ? {
          createdAt: {
            ...(startDate ? { gte: new Date(startDate as string) } : {}),
            ...(endDate ? { lte: new Date(endDate as string) } : {}),
          }
        } : {}),
      },
    });

    const referrerList = referrers.map((item) => ({
      referrer: item.referrerUrl || 'Direct',
      count: item._count,
    }));

    if (directTraffic > 0) {
      referrerList.push({
        referrer: 'Direct',
        count: directTraffic,
      });
    }

    // Sort by count
    referrerList.sort((a, b) => b.count - a.count);

    res.json({
      success: true,
      data: {
        referrers: referrerList,
      },
    });
  } catch (error: any) {
    logger.error(`Get referrer stats error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: 'Failed to get referrer statistics',
    });
  }
};

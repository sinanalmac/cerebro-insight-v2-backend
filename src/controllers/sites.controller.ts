import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth.middleware';
import logger from '../utils/logger';
import crypto from 'crypto';

const prisma = new PrismaClient();

// Generate unique API key
const generateApiKey = (): string => {
  return crypto.randomBytes(32).toString('hex');
};

export const createSite = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.userId) {
      res.status(401).json({
        success: false,
        error: 'Unauthorized',
      });
      return;
    }

    const { domain } = req.body;

    // Check if site already exists for this user
    const existingSite = await prisma.site.findFirst({
      where: {
        userId: parseInt(req.userId),
        domain,
      },
    });

    if (existingSite) {
      res.status(400).json({
        success: false,
        error: 'Site with this domain already exists',
      });
      return;
    }

    // Create site with unique API key
    const site = await prisma.site.create({
      data: {
        userId: parseInt(req.userId),
        domain,
        apiKey: generateApiKey(),
      },
    });

    logger.info(`New site created: ${domain} by user ${req.userId}`);

    res.status(201).json({
      success: true,
      data: {
        site: {
          id: site.id.toString(),
          domain: site.domain,
          apiKey: site.apiKey,
          createdAt: site.createdAt.toISOString(),
        },
      },
    });
  } catch (error: any) {
    logger.error(`Create site error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: 'Failed to create site',
    });
  }
};

export const getSites = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.userId) {
      res.status(401).json({
        success: false,
        error: 'Unauthorized',
      });
      return;
    }

    const sites = await prisma.site.findMany({
      where: {
        userId: parseInt(req.userId),
      },
      select: {
        id: true,
        domain: true,
        apiKey: true,
        createdAt: true,
        _count: {
          select: {
            events: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json({
      success: true,
      data: {
        sites: sites.map((site) => ({
          id: site.id.toString(),
          domain: site.domain,
          apiKey: site.apiKey,
          eventCount: site._count.events,
          createdAt: site.createdAt.toISOString(),
        })),
      },
    });
  } catch (error: any) {
    logger.error(`Get sites error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: 'Failed to get sites',
    });
  }
};

export const getSite = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.userId) {
      res.status(401).json({
        success: false,
        error: 'Unauthorized',
      });
      return;
    }

    const { id } = req.params;

    const site = await prisma.site.findFirst({
      where: {
        id: parseInt(id),
        userId: parseInt(req.userId),
      },
      include: {
        _count: {
          select: {
            events: true,
          },
        },
      },
    });

    if (!site) {
      res.status(404).json({
        success: false,
        error: 'Site not found',
      });
      return;
    }

    res.json({
      success: true,
      data: {
        site: {
          id: site.id.toString(),
          domain: site.domain,
          apiKey: site.apiKey,
          eventCount: site._count.events,
          createdAt: site.createdAt.toISOString(),
        },
      },
    });
  } catch (error: any) {
    logger.error(`Get site error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: 'Failed to get site',
    });
  }
};

export const updateSite = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.userId) {
      res.status(401).json({
        success: false,
        error: 'Unauthorized',
      });
      return;
    }

    const { id } = req.params;
    const { domain } = req.body;

    const site = await prisma.site.findFirst({
      where: {
        id: parseInt(id),
        userId: parseInt(req.userId),
      },
    });

    if (!site) {
      res.status(404).json({
        success: false,
        error: 'Site not found',
      });
      return;
    }

    const updatedSite = await prisma.site.update({
      where: {
        id: parseInt(id),
      },
      data: {
        domain,
      },
    });

    logger.info(`Site updated: ${updatedSite.domain} by user ${req.userId}`);

    res.json({
      success: true,
      data: {
        site: {
          id: updatedSite.id.toString(),
          domain: updatedSite.domain,
          apiKey: updatedSite.apiKey,
          createdAt: updatedSite.createdAt.toISOString(),
        },
      },
    });
  } catch (error: any) {
    logger.error(`Update site error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: 'Failed to update site',
    });
  }
};

export const deleteSite = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.userId) {
      res.status(401).json({
        success: false,
        error: 'Unauthorized',
      });
      return;
    }

    const { id } = req.params;

    const site = await prisma.site.findFirst({
      where: {
        id: parseInt(id),
        userId: parseInt(req.userId),
      },
    });

    if (!site) {
      res.status(404).json({
        success: false,
        error: 'Site not found',
      });
      return;
    }

    await prisma.site.delete({
      where: {
        id: parseInt(id),
      },
    });

    logger.info(`Site deleted: ${site.domain} by user ${req.userId}`);

    res.json({
      success: true,
      message: 'Site deleted successfully',
    });
  } catch (error: any) {
    logger.error(`Delete site error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: 'Failed to delete site',
    });
  }
};

export const regenerateApiKey = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.userId) {
      res.status(401).json({
        success: false,
        error: 'Unauthorized',
      });
      return;
    }

    const { id } = req.params;

    const site = await prisma.site.findFirst({
      where: {
        id: parseInt(id),
        userId: parseInt(req.userId),
      },
    });

    if (!site) {
      res.status(404).json({
        success: false,
        error: 'Site not found',
      });
      return;
    }

    const updatedSite = await prisma.site.update({
      where: {
        id: parseInt(id),
      },
      data: {
        apiKey: generateApiKey(),
      },
    });

    logger.info(`API key regenerated for site: ${updatedSite.domain}`);

    res.json({
      success: true,
      data: {
        site: {
          id: updatedSite.id.toString(),
          domain: updatedSite.domain,
          apiKey: updatedSite.apiKey,
          createdAt: updatedSite.createdAt.toISOString(),
        },
      },
    });
  } catch (error: any) {
    logger.error(`Regenerate API key error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: 'Failed to regenerate API key',
    });
  }
};

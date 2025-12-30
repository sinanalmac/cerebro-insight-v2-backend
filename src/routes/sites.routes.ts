import { Router } from 'express';
import {
  createSite,
  getSites,
  getSite,
  updateSite,
  deleteSite,
  regenerateApiKey,
} from '../controllers/sites.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { validate } from '../middleware/validation.middleware';
import { z } from 'zod';

const router: Router = Router();

// Validation schemas
const createSiteSchema = z.object({
  domain: z.string().min(3, 'Domain must be at least 3 characters').regex(
    /^[a-zA-Z0-9][a-zA-Z0-9-_.]*[a-zA-Z0-9]$/,
    'Invalid domain format'
  ),
});

const updateSiteSchema = z.object({
  domain: z.string().min(3, 'Domain must be at least 3 characters').regex(
    /^[a-zA-Z0-9][a-zA-Z0-9-_.]*[a-zA-Z0-9]$/,
    'Invalid domain format'
  ),
});

// All routes require authentication
router.use(authMiddleware);

/**
 * @route   POST /api/sites
 * @desc    Create a new site
 * @access  Private
 */
router.post('/', validate(createSiteSchema), createSite);

/**
 * @route   GET /api/sites
 * @desc    Get all user sites
 * @access  Private
 */
router.get('/', getSites);

/**
 * @route   GET /api/sites/:id
 * @desc    Get single site
 * @access  Private
 */
router.get('/:id', getSite);

/**
 * @route   PUT /api/sites/:id
 * @desc    Update site
 * @access  Private
 */
router.put('/:id', validate(updateSiteSchema), updateSite);

/**
 * @route   DELETE /api/sites/:id
 * @desc    Delete site
 * @access  Private
 */
router.delete('/:id', deleteSite);

/**
 * @route   POST /api/sites/:id/regenerate-key
 * @desc    Regenerate site API key
 * @access  Private
 */
router.post('/:id/regenerate-key', regenerateApiKey);

export default router;

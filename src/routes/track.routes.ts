import { Router } from 'express';
import {
  trackEvent,
  getAnalytics,
  getPageStats,
  getDeviceStats,
  getBrowserStats,
  getReferrerStats
} from '../controllers/track.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router: Router = Router();

/**
 * @route   POST /api/track/event
 * @desc    Track an event
 * @access  Public (API key required) - Open CORS
 */
router.post('/event', (req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  return next();
}, trackEvent);

// Keep backward compatibility
router.post('/', (req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  return next();
}, trackEvent);

/**
 * @route   GET /api/track/analytics/:siteId
 * @desc    Get analytics for a site
 * @access  Private
 */
router.get('/analytics/:siteId', authMiddleware, getAnalytics);

/**
 * @route   GET /api/track/analytics/:siteId/pages
 * @desc    Get page statistics for a site
 * @access  Private
 */
router.get('/analytics/:siteId/pages', authMiddleware, getPageStats);

/**
 * @route   GET /api/track/analytics/:siteId/devices
 * @desc    Get device distribution for a site
 * @access  Private
 */
router.get('/analytics/:siteId/devices', authMiddleware, getDeviceStats);

/**
 * @route   GET /api/track/analytics/:siteId/browsers
 * @desc    Get browser distribution for a site
 * @access  Private
 */
router.get('/analytics/:siteId/browsers', authMiddleware, getBrowserStats);

/**
 * @route   GET /api/track/analytics/:siteId/referrers
 * @desc    Get referrer statistics for a site
 * @access  Private
 */
router.get('/analytics/:siteId/referrers', authMiddleware, getReferrerStats);

export default router;

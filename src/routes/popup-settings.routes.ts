import { Router } from 'express';
import {
  getPopupSettings,
  updatePopupSettings,
  getPopupSettingsByApiKey,
} from '../controllers/popup-settings.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

// Protected routes (require authentication)
router.get('/:siteId', authMiddleware, getPopupSettings);
router.put('/:siteId', authMiddleware, updatePopupSettings);

// Public route for tracking script (API key validation) - Open CORS
router.get('/public/settings', (_req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  next();
}, getPopupSettingsByApiKey);

export default router;

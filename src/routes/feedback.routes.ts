import { Router } from 'express';
import {
  submitFeedback,
  getFeedbacks,
  getFeedback,
  deleteFeedback,
} from '../controllers/feedback.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router: Router = Router();

// Public endpoint - Submit feedback (requires API key in header or body)
router.post('/', submitFeedback);

// Protected endpoints - Require authentication
router.get('/site/:siteId', authMiddleware, getFeedbacks);
router.get('/:feedbackId', authMiddleware, getFeedback);
router.delete('/:feedbackId', authMiddleware, deleteFeedback);

export default router;

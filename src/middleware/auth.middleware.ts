import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';
import logger from '../utils/logger';

export interface AuthRequest extends Request {
  userId?: string;
  email?: string;
}

export const authMiddleware = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        success: false,
        error: 'No token provided',
      });
      return;
    }

    const token = authHeader.replace('Bearer ', '');
    const decoded = verifyToken(token);

    req.userId = decoded.userId;
    req.email = decoded.email;

    next();
  } catch (error: any) {
    logger.error(`Auth error: ${error.message}`);
    res.status(401).json({
      success: false,
      error: 'Invalid or expired token',
    });
  }
};

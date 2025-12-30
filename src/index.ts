import { createServer } from 'http';
import { Server } from 'socket.io';
import app from './app';
import config from './config';
import logger from './utils/logger';
import prisma from './utils/prisma';

const server = createServer(app);

// Socket.IO setup
const io = new Server(server, {
  cors: {
    origin: config.cors.origin,
    credentials: true,
  },
});

// Socket.IO connection handler
io.on('connection', (socket) => {
  logger.info(`Client connected: ${socket.id}`);

  socket.on('disconnect', () => {
    logger.info(`Client disconnected: ${socket.id}`);
  });

  // Real-time event tracking
  socket.on('realtime:subscribe', (siteId: number) => {
    socket.join(`site:${siteId}`);
    logger.debug(`Client ${socket.id} subscribed to site ${siteId}`);
  });

  socket.on('realtime:unsubscribe', (siteId: number) => {
    socket.leave(`site:${siteId}`);
    logger.debug(`Client ${socket.id} unsubscribed from site ${siteId}`);
  });
});

// Export io for use in other modules
export { io };

// Start server
const PORT = config.port;

server.listen(PORT, async () => {
  logger.info(`🚀 Server running on port ${PORT}`);
  logger.info(`📝 Environment: ${config.env}`);
  logger.info(`🔗 API Prefix: ${config.apiPrefix}`);

  // Test database connection
  try {
    await prisma.$connect();
    logger.info('✅ Database connected successfully');
  } catch (error) {
    logger.error('❌ Database connection failed');
    logger.error(error);
    process.exit(1);
  }
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down gracefully');
  await prisma.$disconnect();
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', async () => {
  logger.info('SIGINT received, shutting down gracefully');
  await prisma.$disconnect();
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});

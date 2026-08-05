import { applyWSSHandler } from '@trpc/server/adapters/ws';
import { WebSocketServer } from 'ws';
import { appRouter } from './routers/_app';
import { prisma } from './db';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'tu-jwt-secret';
const WS_PORT = parseInt(process.env.WS_PORT || '3001');

const wss = new WebSocketServer({
  port: WS_PORT,
  verifyClient: (info, callback) => {
    try {
      const url = new URL(info.req.url!, `http://${info.req.headers.host}`);
      const token = url.searchParams.get('token');

      if (!token) {
        callback(false, 401, 'Unauthorized');
        return;
      }

      const decoded = jwt.verify(token, JWT_SECRET) as {
        userId: string;
        username: string;
      };

      (info.req as any).userId = decoded.userId;
      (info.req as any).username = decoded.username;

      callback(true);
    } catch (error) {
      callback(false, 401, 'Unauthorized');
    }
  },
});

applyWSSHandler({
  wss,
  router: appRouter,
  createContext: (opts) => {
    const req = opts.req as any;
    return {
      userId: req.userId,
      username: req.username,
    };
  },
});

wss.on('listening', () => {
  console.log(`WebSocket server listening on port ${WS_PORT}`);
});

process.on('SIGTERM', () => {
  wss.close();
  process.exit(0);
});

process.on('SIGINT', () => {
  wss.close();
  process.exit(0);
});
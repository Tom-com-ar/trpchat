import { applyWSSHandler } from '@trpc/server/adapters/ws';
import { WebSocketServer } from 'ws';
import { appRouter } from './routers/_app';
import jwt from 'jsonwebtoken';
import {IncomingMessage} from 'http';

const JWT_SECRET = process.env.JWT_SECRET || 'tu-jwt-secret';
const WS_PORT = parseInt(process.env.WS_PORT || '3001');

const wss = new WebSocketServer({
  port: WS_PORT,
});

applyWSSHandler({
  wss,
  router: appRouter,
  createContext: ({ req }) => {
    try {
      const url = new URL(req.url || '', `http://localhost:${WS_PORT}`);
      const token = url.searchParams.get('token');
      if (token) {
        const decoded = jwt.verify(token, JWT_SECRET) as {
          userId: string;
          username: string;
        };
        return {
          userId: decoded.userId,
          username: decoded.username,
        };
      }
    } catch {}
    return {};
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
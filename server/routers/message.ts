import { z } from 'zod';
import { router, protectedProcedure } from '../trpc';
import { prisma } from '../db';
import { ee } from '../trpc';
import { on } from 'stream';

export const messageRouter = router({
  getMessages: protectedProcedure
    .input(
      z.object({
        roomId: z.string(),
        limit: z.number().min(1).max(100).default(50),
        cursor: z.string().nullish(),
      })
    )
    .query(async ({ input }) => {
      const messages = await prisma.message.findMany({
        where: {
          roomId: input.roomId,
        },
        include: {
          user: {
            select: {
              id: true,
              username: true,
              displayName: true,
              avatar: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: input.limit + 1,
        cursor: input.cursor ? { id: input.cursor } : undefined,
      });

      let nextCursor: typeof input.cursor = undefined;
      if (messages.length > input.limit) {
        const nextItem = messages.pop();
        nextCursor = nextItem!.id;
      }

      return {
        messages: messages.reverse(),
        nextCursor,
      };
    }),

  sendMessage: protectedProcedure
    .input(
      z.object({
        roomId: z.string(),
        content: z.string().min(1).max(5000),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const membership = await prisma.roomMember.findUnique({
        where: {
          userId_roomId: {
            userId: ctx.userId,
            roomId: input.roomId,
          },
        },
      });

      if (!membership) {
        throw new Error('No eres miembro de esta sala');
      }

      const message = await prisma.message.create({
        data: {
          content: input.content,
          userId: ctx.userId,
          roomId: input.roomId,
        },
        include: {
          user: {
            select: {
              id: true,
              username: true,
              displayName: true,
              avatar: true,
            },
          },
        },
      });

      ee.emit(`newMessage:${input.roomId}`, message);

      return message;
    }),

  onNewMessage: protectedProcedure
    .input(z.object({ roomId: z.string() }))
    .subscription(async function* ({ input, signal }) {
      const eventIterator = on(ee, `newMessage:${input.roomId}`, { signal });

      for await (const [message] of eventIterator) {
        yield message as any;
      }
    }),

  setTyping: protectedProcedure
    .input(
      z.object({
        roomId: z.string(),
        isTyping: z.boolean(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await prisma.typingIndicator.upsert({
        where: {
          userId_roomId: {
            userId: ctx.userId,
            roomId: input.roomId,
          },
        },
        update: {
          isTyping: input.isTyping,
        },
        create: {
          userId: ctx.userId,
          roomId: input.roomId,
          isTyping: input.isTyping,
        },
      });

      ee.emit(`typing:${input.roomId}`, {
        userId: ctx.userId,
        username: ctx.username,
        isTyping: input.isTyping,
      });

      return { success: true };
    }),

  onTyping: protectedProcedure
    .input(z.object({ roomId: z.string() }))
    .subscription(async function* ({ input, signal }) {
      const eventIterator = on(ee, `typing:${input.roomId}`, { signal });

      for await (const [data] of eventIterator) {
        yield data as any;
      }
    }),

  getTypingUsers: protectedProcedure
    .input(z.object({ roomId: z.string() }))
    .query(async ({ input }) => {
      const typingUsers = await prisma.typingIndicator.findMany({
        where: {
          roomId: input.roomId,
          isTyping: true,
        },
        include: {
          user: {
            select: {
              id: true,
              username: true,
              displayName: true,
            },
          },
        },
      });

      return typingUsers;
    }),

  sendPrivateMessage: protectedProcedure
    .input(
      z.object({
        receiverId: z.string(),
        content: z.string().min(1).max(5000),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const message = await prisma.privateMessage.create({
        data: {
          content: input.content,
          senderId: ctx.userId,
          receiverId: input.receiverId,
        },
      });

      return message;
    }),

  getPrivateMessages: protectedProcedure
    .input(
      z.object({
        receiverId: z.string(),
        limit: z.number().min(1).max(100).default(50),
      })
    )
    .query(async ({ ctx, input }) => {
      const messages = await prisma.privateMessage.findMany({
        where: {
          OR: [
            { senderId: ctx.userId, receiverId: input.receiverId },
            { senderId: input.receiverId, receiverId: ctx.userId },
          ],
        },
        orderBy: { createdAt: 'desc' },
        take: input.limit,
      });

      return messages.reverse();
    }),
});

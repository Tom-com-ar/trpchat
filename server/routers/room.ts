import { z } from 'zod';
import { router, protectedProcedure } from '../trpc';
import { prisma } from '../db';
import { ee } from '../trpc';

export const roomRouter = router({
  getAll: protectedProcedure.query(async () => {
    const rooms = await prisma.room.findMany({
      include: {
        _count: {
          select: { messages: true, members: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return rooms;
  }),

  getById: protectedProcedure
    .input(z.object({ roomId: z.string() }))
    .query(async ({ input }) => {
      const room = await prisma.room.findUnique({
        where: { id: input.roomId },
        include: {
          members: {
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
          },
          _count: {
            select: { messages: true },
          },
        },
      });

      if (!room) {
        throw new Error('Sala no encontrada');
      }

      return room;
    }),

  create: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1).max(50),
        description: z.string().max(200).optional(),
        isPrivate: z.boolean().default(false),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const room = await prisma.room.create({
        data: {
          name: input.name,
          description: input.description,
          isPrivate: input.isPrivate,
          members: {
            create: {
              userId: ctx.userId,
            },
          },
        },
        include: {
          _count: {
            select: { messages: true, members: true },
          },
        },
      });

      ee.emit('roomCreated', room);

      return room;
    }),

  join: protectedProcedure
    .input(z.object({ roomId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const existingMember = await prisma.roomMember.findUnique({
        where: {
          userId_roomId: {
            userId: ctx.userId,
            roomId: input.roomId,
          },
        },
      });

      if (existingMember) {
        return existingMember;
      }

      const member = await prisma.roomMember.create({
        data: {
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

      ee.emit(`userJoined:${input.roomId}`, {
        userId: ctx.userId,
        username: ctx.username,
      });

      return member;
    }),

  leave: protectedProcedure
    .input(z.object({ roomId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      await prisma.roomMember.delete({
        where: {
          userId_roomId: {
            userId: ctx.userId,
            roomId: input.roomId,
          },
        },
      });

      ee.emit(`userLeft:${input.roomId}`, {
        userId: ctx.userId,
        username: ctx.username,
      });

      return { success: true };
    }),

  getUserRooms: protectedProcedure.query(async ({ ctx }) => {
    const rooms = await prisma.room.findMany({
      where: {
        members: {
          some: {
            userId: ctx.userId,
          },
        },
      },
      include: {
        _count: {
          select: { messages: true, members: true },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    return rooms;
  }),

  search: protectedProcedure
    .input(z.object({ query: z.string() }))
    .query(async ({ input }) => {
      const rooms = await prisma.room.findMany({
        where: {
          name: {
            contains: input.query,
            mode: 'insensitive',
          },
          isPrivate: false,
        },
        include: {
          _count: {
            select: { messages: true, members: true },
          },
        },
        take: 10,
      });

      return rooms;
    }),
});
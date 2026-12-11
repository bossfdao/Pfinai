import { PrismaClient } from "@prisma/client";

// Next.js dev 環境下避免每次hot-reload都開新connection
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma || new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

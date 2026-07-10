import { PrismaClient } from '@/app/generated/prisma/client'

// Singleton — reads the connection string from DATABASE_URL (SQLite locally
// or serverless Postgres on Vercel). Reused across hot-reloads in dev.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient }

export const prisma = globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

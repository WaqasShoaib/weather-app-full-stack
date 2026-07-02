import { PrismaClient } from '@/app/generated/prisma/client'
import path from 'path'

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

const dbUrl = `file:${path.resolve(process.cwd(), 'prisma', 'weather.db')}`

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasourceUrl: dbUrl,
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

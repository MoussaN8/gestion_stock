import { PrismaClient } from '../app/generated/prisma/client'

declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined
}

// Création du PrismaClient en singleton
const prisma = global.prisma || new PrismaClient()

// Evite de recréer Prisma en dev à chaque hot reload
if (process.env.NODE_ENV !== 'production') global.prisma = prisma

export default prisma

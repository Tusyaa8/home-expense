import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  pgPool: Pool | undefined;
  prisma: PrismaClient | undefined;
};

function createPool(): Pool {
  const connectionString = process.env.DATABASE_URL;
  return new Pool({
    connectionString,
    max: 10,
  });
}

export const pgPool = globalForPrisma.pgPool ?? createPool();

function createPrismaClient(): PrismaClient {
  const adapter = new PrismaPg(pgPool);
  return new PrismaClient({ adapter });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.pgPool = pgPool;
  globalForPrisma.prisma = prisma;
}

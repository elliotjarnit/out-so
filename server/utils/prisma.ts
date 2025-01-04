import type { Prisma } from "@prisma/client";
import { PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient();

export type PrismaJson = Prisma.JsonObject;

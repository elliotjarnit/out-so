import {getUser} from "~/server/utils/auth";
import { Prisma, PrismaClient } from '@prisma/client'

const prisma = new PrismaClient();

export default defineEventHandler(async (event) => {
  const user = await getUser(event);
  return prisma.video.findMany({
    where: {
      userId: user.id
    }
  });

});

import {getUser} from "~/server/utils/auth";
import type {Prisma} from '@prisma/client';
import { PrismaClient} from '@prisma/client'

const prisma = new PrismaClient();

export default defineEventHandler(async (event) => {
  const user = await getUser(event);
  const query = getQuery(event)

  const provList = await prisma.provider.findMany({
    where: {
      userId: user.id
    },
  });

  // Add to videoCount to the query to get the video count for each provider
  if (query.videoCount === 'true') {
    for (let i = 0; i < provList.length; i++) {
      (provList[i].data as Prisma.JsonObject).videoCount = await getVideoCount(provList[i]);
    }
  }

  return provList;
});

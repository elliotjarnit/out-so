import {getUser} from "~/server/utils/auth";
import {PrismaClient} from "@prisma/client";

const prisma = new PrismaClient();

export default defineEventHandler(async (event) => {
  const user = await getUser(event);
  const body = await readBody(event);

  if (body.setupCompleted) {
    return prisma.user.update({
      where: {
        id: user.id
      },
      data: {
        setupCompleted: true
      }
    });
  }
});

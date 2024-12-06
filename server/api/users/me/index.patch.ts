import {getUser} from "~/server/utils/auth";
import {PrismaClient} from "@prisma/client";

const prisma = new PrismaClient();

export default defineEventHandler(async (event) => {
  const user = await getUser(event);
  const body = await readBody(event);

  const changes: any = {};
  if (body.setupCompleted) {
    changes.setupCompleted = body.setupCompleted;
  }

  const newUser = await prisma.user.update({
    where: {
      id: user.id
    },
    data: {
      ...changes
    }
  });

  const safeUser = {
    id: newUser.id,
    email: newUser.email,
    username: newUser.username,
    setupCompleted: newUser.setupCompleted,
    emailVerified: newUser.emailVerified
  }

  await replaceUserSession(event, {
    user: safeUser
  })

  return safeUser;
});

import {getUser} from "~/server/utils/auth";
import {PrismaClient} from "@prisma/client";

const prisma = new PrismaClient();

export default defineEventHandler(async (event) => {
  const user = await getUser(event);
  const body = await readBody(event);

  let changes = {};
  if (body.setupCompleted) {
    changes.setupCompleted = body.setupCompleted;
  }

  console.log("Changes", changes);

  const newUser = prisma.user.update({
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
    setupCompleted: newUser.setupCompleted
  }

  await setUserSession(event, {
    user: safeUser
  })

  return safeUser;
});

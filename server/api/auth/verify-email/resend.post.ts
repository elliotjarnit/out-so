import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export default eventHandler(async (event) => {
  const user = await getUser(event);

  if (user.emailVerified) {
    return;
  }

  // Check for existing tokens and delete them
  await prisma.verificationToken.deleteMany({
    where: {
      userId: user.id,
      identifier: user.email,
    },
  });

  await sendVerificationEmail(user.email, user.id);

  setResponseStatus(event, 204);
  return;
});
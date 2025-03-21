import {getUser} from "~/server/utils/auth";

export default defineEventHandler(async (event) => {
  const user = await getUser(event);

  await prisma.notification.updateMany({
    where: {
      userId: user.id,
      read: false,
    },
    data: {
      read: true,
    },
  });

  setResponseStatus(event, 204);
  return;
});

export default defineEventHandler(async (event) => {
  const user = await getUser(event);
  const body = await readBody(event);
  const id = parseInt(getRouterParam(event, "id") || "");

  const changes: any = {};

  if (body.title) {
    changes.title = body.title;
  }

  if (body.description !== undefined) {
    changes.description = body.description;
  }

  if (body.tags) {
    changes.tags = body.tags;
  }

  if (body.thumbnail) {
    changes.thumbnail = body.thumbnail;
  }

  return await prisma.video.update({
    where: {
      id,
      userId: user.id,
    },
    data: {
      ...changes,
    },
  });
});

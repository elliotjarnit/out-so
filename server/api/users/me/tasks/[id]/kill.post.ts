import { runs } from "@trigger.dev/sdk/v3";

export default defineEventHandler(async (event) => {
  const user = await getUser(event);
  const id = getRouterParam(event, "id");

  const run = await runs.retrieve('run_' + id);

  if (!run) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Run not found',
    });
  }

  if (!run.tags.includes(`user:${user?.id}`)) {
    throw createError({
      statusCode: 403,
      statusMessage: 'Forbidden',
    });
  }

  const runCancel = await runs.cancel('run_' + id);

  if (runCancel.id) {
    setResponseStatus(event, 204);
    return;
  } else {
    throw createError({
      statusCode: 404,
      statusMessage: 'Run not found',
    });
  }
});

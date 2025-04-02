import { getUser } from "~/server/utils/auth";
import { DateTime } from "luxon";
import { uploadTask } from "~/trigger/upload";

const runtimeConfig = useRuntimeConfig();

export default defineEventHandler(async (event) => {
  const user = await getUser(event);
  const body = await readBody(event);

  if (!body?.schedule || Object.keys(body.schedule).length === 0) {
    throw createError({
      statusCode: 400,
      statusMessage: "Schedule is required",
    });
  }

  // Get all providers and remove duplicates
  let providers: any[] = [];

  for (const date in body.schedule) {
    for (const { to } of body.schedule[date]) {
      providers = providers.concat(to);
    }
  }

  const uniqueProviders = [...new Set(providers)];

  const fromProviders = [];

  for (const date in body.schedule) {
    const dateObj = DateTime.fromISO(date);
    if (!dateObj.isValid || dateObj.diffNow().milliseconds < 0) {
      throw createError({
        statusCode: 400,
        statusMessage: "Invalid date",
      });
    }

    for (const { providerId } of body.schedule[date]) {
      fromProviders.push(providerId);
    }
  }

  const uniqueFromProviders = [...new Set(fromProviders)];

  const videoIds = [];

  for (const date in body.schedule) {
    for (const { videoId } of body.schedule[date]) {
      videoIds.push(videoId);
    }
  }

  const run = await uploadTask.trigger(
    {
      user: user?.id,
      schedule: body.schedule,
    },
    {
      tags: [
        `user:${user?.id}`,
        ...uniqueFromProviders.map((provider) => `from-provider:${provider}`),
        ...uniqueProviders.map((provider) => `to-provider:${provider}`),
        `env:${runtimeConfig.public.env}`
      ],
      queue: {
        name: "upload-default",
        concurrencyLimit: 10,
      },
      concurrencyKey: user?.id.toString(),
    },
  );

  return {
    id: run.id.replace("run_", ""),
  };
});

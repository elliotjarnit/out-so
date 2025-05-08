import { getUser } from "~/server/utils/auth";
import { DateTime } from "luxon";
import { uploadTask } from "~/trigger/upload";
import { getUserPlan } from "~/server/utils/auth";
import { prisma } from "~/server/utils/prisma";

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

  const plan = await getUserPlan(event);
  const monthLimit = new Date();
  monthLimit.setDate(1);
  monthLimit.setHours(0, 0, 0, 0);

  const monthlyUploadCount = await prisma.videoRemoteLocation.count({
    where: {
      userId: user.id,
      wasImported: false,
      isOriginalLocation: false,
      originallyUploadedAt: {
        gte: monthLimit,
      },
    },
  });

  const maxMonthlyUploadCount = plan === "free" ? 25 : 250;
  const monthlyUploadsLeft = maxMonthlyUploadCount - monthlyUploadCount;

  if (monthlyUploadsLeft <= 0) {
    throw createError({
      statusCode: 403,
      statusMessage: "Monthly upload limit reached. Upgrade your plan or wait until next month.",
    });
  }

  const run = await uploadTask.trigger(
    {
      user: user?.id,
      schedule: body.schedule,
      monthlyUploadsLeft: monthlyUploadsLeft,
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

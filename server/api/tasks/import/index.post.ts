// Start importing videos from platform
import { tasks, runs } from "@trigger.dev/sdk/v3";
const runtimeConfig = useRuntimeConfig();

export default defineEventHandler(async (event) => {
  const user = await getUser(event);
  //
  // const user = {
  //   id: "sbdrf6h76mpqebyz"
  // }

  const body = await readBody(event);

  if (!body?.id) {
    throw createError({
      statusCode: 400,
      statusMessage: "ID is required",
    });
  }

  const plan = await getUserPlan(event);
  const maxVideoCount = plan === "free" ? 50 : 1000;
  const videoCount = await prisma.video.count({
    where: {
      userId: user?.id,
      blobLocation: {
        not: null,
      },
    },
  });
  const videosLeft = maxVideoCount - videoCount;

  if (videosLeft <= 0) {
    throw createError({
      statusCode: 403,
      statusMessage: "Video import limit reached. Upgrade your plan or delete some videos.",
    });
  }

  const providerQuery = await prisma.provider.findMany({
    where: {
      id: body.id,
    },
  });

  if (providerQuery.length === 0) {
    throw createError({
      statusCode: 404,
      statusMessage: "Provider not found",
    });
  }

  const provider = providerQuery[0];

  if (provider.userId !== user?.id) {
    throw createError({
      statusCode: 403,
      statusMessage: "Forbidden",
    });
  }

  let runsData = await runs.list({
    limit: 100,
    tag: [`user:${user?.id}`],
    from: new Date("2025-04-04T00:00:00Z"),
    status: ["QUEUED", "EXECUTING", "REATTEMPTING", "FROZEN"],
  });

  switch (provider.type) {
    case "YOUTUBE":
      const youtubeRuns = runsData.data.filter((run) =>
        run.taskIdentifier.startsWith("youtube-import-channel"),
      );

      // Dont import if there is already a run for this provider
      if (youtubeRuns.length > 0) {
        throw createError({
          statusCode: 400,
          statusMessage: "Already importing this provider",
        });
      }

      return await tasks.trigger(
        "youtube-import-channel",
        {
          youtubeChannelId: provider.platformId,
          user: user?.id,
          providerId: provider.id,
          providerPicture: (provider?.data as PrismaJson)?.picture,
          videoLimit: videosLeft,
          ids: body?.ids,
        },
        {
          tags: [`user:${user?.id}`, `provider:${provider.id}`, `env:${runtimeConfig.public.env}`],
          queue: {
            name: "import-tiktok-default",
            concurrencyLimit: 1,
          },
          concurrencyKey: user?.id.toString(),
        },
      );
    case "TIKTOK":
      const tiktokRuns = runsData.data.filter((run) =>
        run.taskIdentifier.startsWith("tiktok-import-channel"),
      );

      // Dont import if there is already a run for this provider
      if (tiktokRuns.length > 0) {
        throw createError({
          statusCode: 400,
          statusMessage: "Already importing this provider",
        });
      }

      return await tasks.trigger(
        "tiktok-import-channel",
        {
          user: user?.id,
          providerId: provider.id,
          providerPicture: (provider?.data as PrismaJson)?.picture,
          videoLimit: videosLeft,
          ids: body?.ids,
        },
        {
          tags: [`user:${user?.id}`, `provider:${provider.id}`, `env:${runtimeConfig.public.env}`],
          queue: {
            name: "import-tiktok-default",
            concurrencyLimit: 1,
          },
          concurrencyKey: user?.id.toString(),
        },
      );
    case "INSTAGRAM":
      const instagramRuns = runsData.data.filter((run) =>
        run.taskIdentifier.startsWith("instagram-import-channel"),
      );

      // Dont import if there is already a run for this provider
      if (instagramRuns.length > 0) {
        throw createError({
          statusCode: 400,
          statusMessage: "Already importing this provider",
        });
      }

      return await tasks.trigger(
        "instagram-import-channel",
        {
          user: user?.id,
          providerId: provider.id,
          providerPicture: (provider?.data as PrismaJson)?.picture,
          videoLimit: videosLeft,
          ids: body?.ids,
        },
        {
          tags: [`user:${user?.id}`, `provider:${provider.id}`, `env:${runtimeConfig.public.env}`],
          queue: {
            name: "import-instagram-default",
            concurrencyLimit: 1,
          },
          concurrencyKey: user?.id.toString(),
        },
      );
  }
});

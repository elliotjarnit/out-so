// Made by ChatGPT
import { Prisma, PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // 1. Fetch all videos and the fields we need
  const videos = await prisma.video.findMany({
    select: {
      id: true,
      userId: true,
      originalProviderId: true,
      uploadedTo: true,
      title: true,
      // assuming your “video” table’s text field is named `description`
      description: true,
      thumbnail: true,
      tags: true,
      form: true,
      createdAt: true,
    },
  });

  for (const video of videos) {
    const { id: videoId, originalProviderId, uploadedTo } = video;
    if (!Array.isArray(uploadedTo)) continue;

    for (const upload of uploadedTo) {
      if (!upload) continue;
      const entry: any = upload;
      let providerId = entry.id;
      if (typeof providerId !== "string") {
        providerId = entry.id.toString();
      }
      let platformId = entry.platformId;
      if (typeof platformId !== "string") {
        platformId = entry.platformId.toString();
      }

      try {
        await prisma.videoRemoteLocation.create({
            data: {
            userId: video.userId,
            platformId,
            providerId,
            videoId,

            // per your mapping
            link: "",
            title: video.title,
            description: video.description,
            thumbnail: video.thumbnail,
            privacyStatus: null,
            tags: video.tags,
            form: video.form,

            // no extra JSON
            extraData: {},

            // determine original vs imported
            isOriginalLocation: providerId === originalProviderId,
            wasImported: providerId !== originalProviderId,

            // timestamp from the Video row
            originallyUploadedAt: video.createdAt,
            },
        });
      } catch (error) {
        console.error(
          `Failed to create videoRemoteLocation for videoId ${videoId} and providerId ${providerId}:`,
          error,
        );
      }
    }
  }

  console.log("✅ Migration complete");
}

main()
  .catch((e) => {
    console.error("Migration failed", e);
    process.exit(1);
  })
  .finally(() => {
    prisma.$disconnect();
  });

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Fetch all images
  const images = await prisma.image.findMany({
    select: {
      id: true,
      link: true,
    },
  });

  console.log(`Found ${images.length} images to update`);

  for (const image of images) {
    try {
      // Check if the link starts with the old domain
      if (image.link?.startsWith('https://images.out.so') || image.link?.startsWith('https://staging.out.so')) {
        const fileExtension = image.link.split('.').pop();
        const newLink = process.env.BASE_URL + "/api/images/" + image.id + "." + fileExtension;

        // Update the image with the new link
        await prisma.image.update({
          where: {
            id: image.id,
          },
          data: {
            link: newLink,
          },
        });

        console.log(`Updated link for image ${image.id} from ${image.link} to ${newLink}`);
      }
    } catch (error) {
      console.error(
        `Failed to update link for image ${image.id}:`,
        error
      );
    }
  }

  console.log("✅ Image link update complete");
}

main()
  .catch((e) => {
    console.error("Link update failed", e);
    process.exit(1);
  })
  .finally(() => {
    prisma.$disconnect();
  }); 
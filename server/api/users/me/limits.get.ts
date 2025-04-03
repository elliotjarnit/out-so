export default defineEventHandler(async (event) => {
    const user =  await getUser(event);

    const plan = await getUserPlan(event);

    const videoCount = await prisma.video.count({
        where: {
        userId: user.id,
        blobLocation: {
            not: null,
        },
        },
    });

    const maxVideoCount = plan === 'free' ? 50 : 20;
    const videosLeft = maxVideoCount - videoCount;

    return {
        maxVideoCount,
        videosLeft,
    }
});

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

    const maxVideoCount = plan === 'free' ? 50 : 1000;
    const videosLeft = maxVideoCount - videoCount;
    const maxAccountCount = plan === 'free' ? 5 : null;

    return {
        maxVideoCount,
        videosLeft,
        maxAccountCount,
    }
});

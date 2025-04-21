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

    const accountCount = await prisma.provider.count({
        where: {
            userId: user.id,
        },
    });

    const monthlyUploadCount = 0;

    const maxVideoCount = plan === 'free' ? 50 : 1000;
    const videosLeft = maxVideoCount - videoCount;
    const maxAccountCount = plan === 'free' ? 5 : null;
    const accountsLeft = maxAccountCount ? maxAccountCount - accountCount : null;
    const maxMonthlyUploadCount = plan === 'free' ? 25 : 250;
    const monthlyUploadsLeft = maxMonthlyUploadCount - monthlyUploadCount;
    const videoQuality = plan === 'free' ? '1080p' : '4k';

    return {
        maxVideoCount,
        videosLeft,
        videoCount,
        maxAccountCount,
        accountsLeft,
        accountCount,
        maxMonthlyUploadCount,
        monthlyUploadsLeft,
        monthlyUploadCount,
        videoQuality,
        plan,
    }
});

import { prisma } from '~/server/utils/prisma';

export default defineEventHandler(async (event) => {
    const id = getRouterParam(event, "id");

    if (!id) {
        throw createError({
            statusCode: 400,
            statusMessage: 'ID is required',
        });
    }

    try {
        const deletedAccount = await prisma.provider.delete({
            where: { 
                id
            },
        });

        return {
            success: true,
            data: deletedAccount,
        };
    } catch (error) {
        throw createError({
            statusCode: 500,
            statusMessage: 'Failed to delete linked account',
        });
    }
});
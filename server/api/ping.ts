export default defineEventHandler(async (event) => {
  const body = await readBody(event);

  if (!body?.token) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Token is required',
    });
  }

  return await fetch("https://httpbin.org/get");
});

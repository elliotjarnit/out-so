export default eventHandler(async (event) => {
  await clearUserSession(event);
  return new Response(null, { status: 204 });
});

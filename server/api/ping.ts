export default defineEventHandler(async (event) => {
  return new Response('pong', { status: 200 });
});

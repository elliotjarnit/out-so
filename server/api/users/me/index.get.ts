import {getServerSession} from "#auth";

export default defineEventHandler((event) => {
  const { user } = await getServerSession(event);
  return user;
});

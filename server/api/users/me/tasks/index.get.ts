import { runs } from "@trigger.dev/sdk/v3";

export default defineEventHandler(async (event) => {
  const user = await getUser(event);

  const runsData = await runs.list({
    limit: 20,
    tag: [`user:${user?.id}`],
  });

  return {
    runs: runsData.data,
  };
});

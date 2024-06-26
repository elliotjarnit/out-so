export default defineEventHandler(async (event) => {
  return await runTask('youtube:import', {
    payload: {
      ids: ['OUzmRxa1lK8'],
      user: 'c0d575af-eb47-4c25-8c4a-3e0a7f17d21a',
      providerId: '1'
    }
  })
});

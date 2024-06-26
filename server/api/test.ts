export default defineEventHandler(async (event) => {
  return await runTask('youtube:import', {
    payload: {
      ids: ['OUzmRxa1lK8'],
      user: 'c0d575af-eb47-4c25-8c4a-3e0a7f17d21a',
      providerId: 'f5b0a0c1-5f2e-4e7c-8e8d-7e4c4d3b2c9e'
    }
  })
});

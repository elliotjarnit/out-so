type fetchOptions = Parameters<typeof useFetch>;

export default async function (...parameters: fetchOptions) {
  const headers = useRequestHeaders(['cookie'])
  return useFetch(parameters[0], {
    ...parameters[1],
    headers: {
      ...parameters[1]?.headers,
      ...headers,
    },
  })
}

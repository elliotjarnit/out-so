import type {UseFetchOptions} from "#app";
import type {KeysOf} from "#app/composables/asyncData";

export default async function (url: string, options: UseFetchOptions<any, any, KeysOf<any>, null, any, "get"> = {}) {
  const headers = useRequestHeaders(['cookie']) as HeadersInit
  return await useFetch(url, {
    ...options,
    headers: {
      ...headers,
      ...options.headers,
    },
  })
}

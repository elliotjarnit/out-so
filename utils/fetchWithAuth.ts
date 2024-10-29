import type {NitroFetchOptions, NitroFetchRequest} from "nitropack";

export default async function (request: NitroFetchRequest, opts?: NitroFetchOptions<any>) {
  const headers = useRequestHeaders(['cookie']) as HeadersInit
  return await $fetch(request, {
    ...opts,
    headers: {
      ...headers,
      ...opts?.headers,
    },
  });
}

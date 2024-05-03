// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  devtools: { enabled: true },
  modules: [
      // "@sidebase/nuxt-auth",
    "@formkit/auto-animate",
    "nuxt-icon", "@nuxt/ui",
    "nuxt-link-checker",
    "@nuxthub/core",
    "nuxt-openapi-docs-module"
  ],
  hub: {
    database: true
  }
})
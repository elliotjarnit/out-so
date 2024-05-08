// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  devtools: { enabled: true },
  modules: [
    "@formkit/auto-animate",
    "nuxt-icon",
    "@nuxt/ui",
    "nuxt-link-checker",
    "@nuxthub/core",
    "@nuxtjs/supabase"
  ],
  supabase: {
    redirectOptions: {
      login: '/login',
      callback: '/welcome',
      exclude: ["/", "/login", "/register", "welcome"]
    }
  },
  hub: {
    database: true
  },
  runtimeConfig: {
    public: {
      baseURL: process.env.BASE_URL || "http://localhost:3000"
    }
  }
})

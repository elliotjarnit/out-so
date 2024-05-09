// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  devtools: { enabled: true },
  modules: [
    "@formkit/auto-animate",
    "@nuxt/ui",
    "nuxt-link-checker",
    "@nuxthub/core",
    "@nuxtjs/supabase",
    "@nuxtjs/google-fonts",
    "nuxt-svgo"
  ],
  supabase: {
    redirectOptions: {
      login: '/login',
      callback: '/welcome',
      exclude: ["/", "/login", "/register", "welcome"]
    }
  },
  googleFonts: {
    families: {
      Inter: [300, 400, 500, 600, 700]
    }
  },
  colorMode: {
    preference: 'system',
    fallback: 'light',
  },
  hub: {
    database: true
  },
  runtimeConfig: {
    public: {
      baseURL: process.env.BASE_URL || "http://localhost:3000"
    }
  },
  svgo: {
    defaultImport: 'component',
    autoImportPath: './assets/icons/',
    componentPrefix: 'icon',
  },
})

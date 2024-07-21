// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  devtools: { enabled: true },
  modules: [
    "@formkit/auto-animate",
    "nuxt-link-checker",
    "@nuxthub/core",
    "@nuxtjs/supabase",
    "@nuxtjs/google-fonts",
    "nuxt-svgo",
    "nuxt-icon",
    '@pinia/nuxt',
  ],
  supabase: {
    redirect: false
  },
  googleFonts: {
    families: {
      Inter: [300, 400, 500, 600, 700]
    }
  },
  hub: {
    database: true,
    kv: true,
    blob: true,
    cache: true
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
  nitro: {
    experimental: {
      openAPI: true,
    }
  }
})

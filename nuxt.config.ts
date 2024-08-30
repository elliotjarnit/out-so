// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  devtools: {
    enabled: true
  },

  modules: [
    "@formkit/auto-animate",
    "nuxt-link-checker",
    "@nuxthub/core",
    "@nuxtjs/google-fonts",
    "nuxt-svgo",
    "nuxt-icon",
    '@pinia/nuxt',
    '@sentry/nuxt/module'
  ],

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
    },
    private: {
      pepper: process.env.PW_PEPPER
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
  },


  sentry: {
    sourceMapsUploadOptions: {
      org: "9b28658a1260",
      project: "main-site",
      authToken: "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",
    },
  },


  compatibilityDate: "2024-08-18"
})

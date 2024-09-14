// https://nuxt.com/docs/api/configuration/nuxt-config
import {sentryVitePlugin} from "@sentry/vite-plugin";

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
    '@pinia/nuxt'
  ],

  routeRules: {
    // /discord
    "/discord": {
      redirect: {
        to: "https://discord.gg/applemusic"
      }
    }
  },

  vite: {
    build: {
      sourcemap: true,
    },
    plugins: [
      sentryVitePlugin({
        org: "9b28658a1260",
        project: "main-site",
        authToken: process.env.SENTRY_AUTH_TOKEN
      }),
    ],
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
      baseURL: process.env.BASE_URL || "http://localhost:3000",
      oauthYoutubeClientId: process.env.OAUTH_YOUTUBE_CLIENT_ID || "",
      oauthTiktokClientId: process.env.OAUTH_TIKTOK_CLIENT_ID || "",
      sentry: {
        dsn: 'https://d81d66b899532c460ba5d3235200e373@o4507864420712448.ingest.us.sentry.io/4507864428511232',
        environment: 'development',
      }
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


  compatibilityDate: "2024-08-18"
})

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
    css: {
      preprocessorOptions: {
        scss: {
          api: 'modern-compiler'
        }
      }
    }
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
      oauthTiktokClientId: process.env.OAUTH_TIKTOK_CLIENT_ID || ""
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

  compatibilityDate: "2024-10-17",
})

// https://nuxt.com/docs/api/configuration/nuxt-config

export default defineNuxtConfig({
  nitro: {
    // Uncomment part below to debug builds locally
    minify: false,
    rollupConfig: {
      external: ["cloudflare:sockets"],
    },
  },

  modules: [
    "nuxt-link-checker",
    "@nuxtjs/google-fonts",
    "nuxt-svgo",
    "nuxt-icon",
    '@pinia/nuxt',
    '@vueuse/motion/nuxt',
    "nuxt-auth-utils",
    "@nuxt/eslint",
  ],

  routeRules: {
    // /discord
    "/discord": {
      redirect: {
        to: "https://discord.gg/applemusic"
      }
    }
  },

  components: [
    {
      path: '~/components/ui',
      prefix: 'UI'
    },
    '~/components'
  ],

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
      "Inter": [100, 200, 300, 400, 500, 600, 700, 800, 900],
      "Libre Barcode 128 Text": true
    }
  },

  runtimeConfig: {
    public: {
      baseURL: process.env.BASE_URL || "http://localhost:3000",
      oauthYoutubeClientId: process.env.OAUTH_YOUTUBE_CLIENT_ID || "",
      oauthTiktokClientId: process.env.OAUTH_TIKTOK_CLIENT_ID || ""
    },
    private: {
      pepper: process.env.NUXT_SESSION_PASSWORD
    }
  },

  svgo: {
    defaultImport: 'component',
    autoImportPath: './assets/icons/',
    componentPrefix: 'icon',
  },

  compatibilityDate: "2024-10-17",

  devtools: { enabled: true },
})
import { defineNuxtConfig } from "nuxt/config";
import { getServerConfig, getAuthConfig } from "./config/app";

const serverConfig = getServerConfig();
const authConfig = getAuthConfig();

export default defineNuxtConfig({
  modules: ["@nuxtjs/tailwindcss", "nuxt-lucide-icons", "@pinia/nuxt"],
  css: ["~/assets/css/main.css"],
  components: [
    { path: '~/components/ui', pathPrefix: false },
    { path: '~/components/expenses', pathPrefix: false },
    { path: '~/components/layout', pathPrefix: false },
    { path: '~/components/profile', pathPrefix: false },
    { path: '~/components', pathPrefix: false },
  ],
  app: {
    head: {
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover' }
      ]
    }
  },
  postcss: {
    plugins: {
      tailwindcss: {},
      autoprefixer: {},
    },
  },
  lucide: {
    namePrefix: "Icon", // Now you'd use <IconRocket /> instead of <LucideRocket />
  },
  typescript: {
    strict: true,
  },
  nitro: {
    // Removed stock-updater scheduled task for starter template
    // scheduledTasks: {
    //   '0 * * * *': ['stock-updater'], // Every hour at minute 0
    // },
  },
  devServer: {
    port: serverConfig.port,
    host: serverConfig.host
  },
  runtimeConfig: {
    // Better Auth configuration - using centralized config
    authSecret: authConfig.secret,
    authUrl: serverConfig.baseURL,
    githubClientId: process.env.GITHUB_CLIENT_ID,
    githubClientSecret: process.env.GITHUB_CLIENT_SECRET,
  },
});

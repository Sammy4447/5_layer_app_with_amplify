// Types for the values vite.config.ts inlines with `define`.
declare global {
  interface ImportMetaEnv {
    readonly AMPLIFY_BACKEND_URL: string
    readonly AMPLIFY_BACKEND_PUBLISHABLE_KEY: string
  }
}

export {}

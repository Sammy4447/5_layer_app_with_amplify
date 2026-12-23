import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// The backend URL and publishable key reach the browser bundle through `define`.
// - On Amplify, the deploy sets them as environment variables (process.env).
// - Locally, they come from .env.local (gitignored), filled from
//   `aws amplifygen3 backend info --env preview`.
// Both values are safe in browser code: the key only grants the `anon` role,
// and row level security protects the data.
const REQUIRED = ['AMPLIFY_BACKEND_URL', 'AMPLIFY_BACKEND_PUBLISHABLE_KEY'] as const

export default defineConfig(({ mode }) => {
  // '' = load every variable from the .env files, not only VITE_* ones.
  const fileEnv = loadEnv(mode, process.cwd(), '')

  const define: Record<string, string> = {}
  for (const name of REQUIRED) {
    const value = process.env[name] || fileEnv[name]
    if (!value) {
      // Fail the build instead of shipping a site that cannot reach its backend.
      throw new Error(
        `${name} is not set. Locally, add it to .env.local ` +
          '(values from `aws amplifygen3 backend info --env preview`).',
      )
    }
    define[`import.meta.env.${name}`] = JSON.stringify(value)
  }

  return {
    plugins: [react()],
    define,
  }
})

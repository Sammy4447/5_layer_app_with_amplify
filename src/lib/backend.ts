import { createClient } from '@aws-amplifygen3/backend-client-js'
import { useSessionStore } from '@aws-amplifygen3/auth-js/react'
import type { Database } from './database.types'

// One client for the whole app: auth + data API.
// Before sign-in it calls the backend as `anon`; after sign-in the SDK sends the
// user's token on every request, so the same client becomes `authenticated`.
// `Database` (from `npm run gen-types`) makes table and column names type-checked.
export const backend = createClient<Database>(
  import.meta.env.AMPLIFY_BACKEND_URL,
  import.meta.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY,
)

const refetchSession = () => backend.auth.refetch()

/** Live session state: re-renders when the user signs in or out (in any tab). */
export function useSession() {
  return useSessionStore(backend.auth.$store, refetchSession)
}

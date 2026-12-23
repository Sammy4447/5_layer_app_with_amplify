// The emailed auth links come back to the site root with query parameters:
//   verification link -> /?verified=1                  (our callbackURL)
//   reset link        -> /?reset=1&token=...           (backend appends token)
//                     -> /?reset=1&error=INVALID_TOKEN (expired or used link)

export const verifyCallbackURL = () => `${location.origin}/?verified=1`
export const resetRedirectURL = () => `${location.origin}/?reset=1`

export type AuthLanding =
  | { kind: 'verified' }
  | { kind: 'reset'; token: string }
  | { kind: 'reset-error' }
  | null

function readAuthLanding(): AuthLanding {
  const params = new URLSearchParams(location.search)
  const token = params.get('token')
  if (token) return { kind: 'reset', token }
  if (params.has('reset') && params.has('error')) return { kind: 'reset-error' }
  if (params.has('verified')) return { kind: 'verified' }
  return null
}

/**
 * Read once when the app loads, then strip the parameters from the address bar
 * so the reset token does not stay in history or get bookmarked.
 * Module level on purpose: React StrictMode runs component code twice.
 */
export const initialAuthLanding = readAuthLanding()
if (initialAuthLanding) history.replaceState(null, '', location.pathname)

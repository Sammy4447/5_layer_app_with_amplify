import type { AuthError } from '@aws-amplifygen3/backend-client-js'
import { isAuthRetryableFetchError } from '@aws-amplifygen3/backend-client-js'

// The backend is BetterAuth, which answers with UPPER_CASE codes; the SDK also
// lists lower_case ones. Both are mapped. Unknown codes fall back to the
// server's own message.
const MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: 'Email ya password galat hai.',
  invalid_credentials: 'Email ya password galat hai.',
  USER_ALREADY_EXISTS: 'Is email se account pehle se bana hai. Login kar.',
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: 'Is email se account pehle se bana hai. Login kar.',
  user_already_exists: 'Is email se account pehle se bana hai. Login kar.',
  email_exists: 'Is email se account pehle se bana hai. Login kar.',
  INVALID_EMAIL: 'Email sahi format mein nahi hai.',
  email_address_invalid: 'Email sahi format mein nahi hai.',
  PASSWORD_TOO_SHORT: 'Password kam se kam 8 characters ka hona chahiye.',
  PASSWORD_TOO_LONG: 'Password bahut lamba hai (max 128 characters).',
  weak_password: 'Password kamzor hai, thoda lamba ya mushkil rakh.',
  EMAIL_NOT_VERIFIED: 'Pehle apna email verify kar.',
  email_not_confirmed: 'Pehle apna email verify kar.',
  INVALID_ORIGIN:
    'Backend is site ko trust nahi karta (trustedOrigins). Deploy ke baad dobara try kar.',
  signup_disabled: 'Abhi naye signups band hain.',
  INVALID_TOKEN: 'Ye link expire ho gaya ya pehle use ho chuka hai. Naya link mangwa.',
  INVALID_CALLBACK_URL: 'Is site ka URL backend ke trustedOrigins mein nahi hai.',
  INVALID_REDIRECT_URL: 'Is site ka URL backend ke trustedOrigins mein nahi hai.',
}

/** Sign-in refused because the address is not verified yet. */
export function isEmailNotVerified(error: AuthError | null | undefined) {
  return error?.code === 'EMAIL_NOT_VERIFIED' || error?.code === 'email_not_confirmed'
}

export function authErrorMessage(error: AuthError | null | undefined): string {
  if (!error) return ''
  if (isAuthRetryableFetchError(error)) {
    return 'Backend tak nahi pahunch paaye. Internet check kar ke dobara try kar.'
  }
  if (error.status === 429) {
    return error.retryAfter
      ? `Bahut zyada try ho gaye. ${error.retryAfter} second baad try kar.`
      : 'Bahut zyada try ho gaye. Thodi der baad try kar.'
  }
  return (error.code && MESSAGES[error.code]) || error.message || 'Kuch gadbad ho gayi.'
}

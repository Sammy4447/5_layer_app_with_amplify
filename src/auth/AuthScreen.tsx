import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { backend } from '../lib/backend'
import { authErrorMessage, isEmailNotVerified } from './authErrorMessage'
import { resetRedirectURL, verifyCallbackURL } from './authLinks'

type Mode =
  | { name: 'signin' }
  | { name: 'signup' }
  | { name: 'forgot' }
  | { name: 'check-email'; email: string; reason: 'signup' | 'signin' }
  | { name: 'reset-sent'; email: string }

/** Seconds the backend wants between two emails to the same address. */
const RESEND_COOLDOWN = 60

export function AuthScreen({ notice }: { notice?: string }) {
  const [mode, setMode] = useState<Mode>({ name: 'signin' })
  const [email, setEmail] = useState('')

  let body: ReactNode
  switch (mode.name) {
    case 'signin':
    case 'signup':
      body = (
        <CredentialsForm
          key={mode.name}
          isSignup={mode.name === 'signup'}
          email={email}
          onEmailChange={setEmail}
          notice={notice}
          onNeedsVerification={(address, reason) =>
            setMode({ name: 'check-email', email: address, reason })
          }
          onSwitch={() =>
            setMode(mode.name === 'signin' ? { name: 'signup' } : { name: 'signin' })
          }
          onForgot={() => setMode({ name: 'forgot' })}
        />
      )
      break
    case 'forgot':
      body = (
        <ForgotPasswordForm
          email={email}
          onEmailChange={setEmail}
          onSent={(address) => setMode({ name: 'reset-sent', email: address })}
          onBack={() => setMode({ name: 'signin' })}
        />
      )
      break
    case 'check-email':
      body = (
        <CheckEmail
          email={mode.email}
          reason={mode.reason}
          onBack={() => setMode({ name: 'signin' })}
        />
      )
      break
    case 'reset-sent':
      body = (
        <div className="card">
          <h2>Check your email</h2>
          <p>
            Agar <strong>{mode.email}</strong> ka account hai, toh password reset ka link bhej
            diya hai. Link 1 ghante tak valid hai. Spam folder bhi dekh lena.
          </p>
          <button type="button" onClick={() => setMode({ name: 'signin' })}>
            Back to sign in
          </button>
        </div>
      )
      break
  }

  return (
    <main className="auth">
      <h1 className="logo">
        MCU <span>Tracker</span>
      </h1>
      <p className="tagline">Track every Marvel movie and series you have watched.</p>
      {body}
    </main>
  )
}

function CredentialsForm({
  isSignup,
  email,
  onEmailChange,
  notice,
  onNeedsVerification,
  onSwitch,
  onForgot,
}: {
  isSignup: boolean
  email: string
  onEmailChange: (email: string) => void
  notice?: string
  onNeedsVerification: (email: string, reason: 'signup' | 'signin') => void
  onSwitch: () => void
  onForgot: () => void
}) {
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    const address = email.trim()

    if (isSignup) {
      const { data, error: signUpError } = await backend.auth.signUp.email({
        email: address,
        password,
        name: name.trim() || undefined,
        callbackURL: verifyCallbackURL(),
      })
      if (signUpError) setError(authErrorMessage(signUpError))
      // No session = the account exists but the email must be verified first.
      else if (!data.session) onNeedsVerification(address, 'signup')
      // With a session the store updates by itself and <App> switches screens.
    } else {
      const { error: signInError } = await backend.auth.signIn.email({ email: address, password })
      if (isEmailNotVerified(signInError)) {
        // The backend sends nothing on sign-in (sendOnSignIn: false), so send a
        // fresh link here, with our callbackURL.
        await backend.auth.resendVerificationEmail({
          email: address,
          callbackURL: verifyCallbackURL(),
        })
        onNeedsVerification(address, 'signin')
      } else if (signInError) {
        setError(authErrorMessage(signInError))
      }
    }
    setBusy(false)
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2>{isSignup ? 'Create account' : 'Sign in'}</h2>

      {notice && !isSignup && (
        <p className="notice" role="status">
          {notice}
        </p>
      )}

      {isSignup && (
        <label>
          Name <small>(optional)</small>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            maxLength={60}
          />
        </label>
      )}

      <label>
        Email
        <input
          type="email"
          value={email}
          onChange={(e) => onEmailChange(e.target.value)}
          autoComplete="email"
          required
        />
      </label>

      <label>
        Password
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete={isSignup ? 'new-password' : 'current-password'}
          minLength={8}
          maxLength={128}
          required
        />
      </label>

      {!isSignup && (
        <button type="button" className="link forgot" onClick={onForgot}>
          Forgot password?
        </button>
      )}

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <button type="submit" disabled={busy}>
        {busy ? 'Please wait…' : isSignup ? 'Sign up' : 'Sign in'}
      </button>

      <p className="switch">
        {isSignup ? 'Already have an account?' : 'New here?'}{' '}
        <button type="button" className="link" onClick={onSwitch}>
          {isSignup ? 'Sign in' : 'Create an account'}
        </button>
      </p>
    </form>
  )
}

function CheckEmail({
  email,
  reason,
  onBack,
}: {
  email: string
  reason: 'signup' | 'signin'
  onBack: () => void
}) {
  // A link was just sent, so the first resend waits for the full cooldown.
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = setTimeout(() => setCooldown((s) => s - 1), 1000)
    return () => clearTimeout(timer)
  }, [cooldown])

  async function resend() {
    setBusy(true)
    const { error } = await backend.auth.resendVerificationEmail({
      email,
      callbackURL: verifyCallbackURL(),
    })
    setMessage(error ? authErrorMessage(error) : 'Naya link bhej diya.')
    setCooldown(RESEND_COOLDOWN)
    setBusy(false)
  }

  return (
    <div className="card">
      <h2>Verify your email</h2>
      <p>
        {reason === 'signup' ? 'Account ban gaya! ' : 'Pehle email verify karna hoga. '}
        <strong>{email}</strong> pe ek verification link bheja hai. Link pe click kar, phir yahan
        sign in kar. Link 1 ghante tak valid hai.
      </p>
      <p className="muted small">Mail nahi dikha? Spam folder dekh le.</p>
      {message && (
        <p className="notice" role="status">
          {message}
        </p>
      )}
      <button type="button" disabled={busy || cooldown > 0} onClick={() => void resend()}>
        {cooldown > 0 ? `Resend link (${cooldown}s)` : 'Resend link'}
      </button>
      <button type="button" className="link" onClick={onBack}>
        Back to sign in
      </button>
    </div>
  )
}

function ForgotPasswordForm({
  email,
  onEmailChange,
  onSent,
  onBack,
}: {
  email: string
  onEmailChange: (email: string) => void
  onSent: (email: string) => void
  onBack: () => void
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    const address = email.trim()
    const { error: requestError } = await backend.auth.requestPasswordReset({
      email: address,
      redirectTo: resetRedirectURL(),
    })
    setBusy(false)
    // Same answer whether or not the account exists, so the form cannot be used
    // to find out who has an account. Only network, rate-limit and config
    // errors are shown.
    const showError =
      requestError &&
      (!requestError.status ||
        requestError.status === 429 ||
        requestError.code === 'INVALID_REDIRECT_URL')
    if (showError) setError(authErrorMessage(requestError))
    else onSent(address)
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2>Reset password</h2>
      <p className="muted small">Apna email daal, hum password reset ka link bhejenge.</p>
      <label>
        Email
        <input
          type="email"
          value={email}
          onChange={(e) => onEmailChange(e.target.value)}
          autoComplete="email"
          required
        />
      </label>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" disabled={busy}>
        {busy ? 'Please wait…' : 'Send reset link'}
      </button>
      <button type="button" className="link" onClick={onBack}>
        Back to sign in
      </button>
    </form>
  )
}

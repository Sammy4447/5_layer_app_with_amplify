import { useState, type FormEvent } from 'react'
import { backend } from '../lib/backend'
import { authErrorMessage } from './authErrorMessage'

type Mode = 'signin' | 'signup'

export function AuthScreen() {
  const [mode, setMode] = useState<Mode>('signin')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')

    const result =
      mode === 'signup'
        ? await backend.auth.signUp.email({
            email: email.trim(),
            password,
            name: name.trim() || undefined,
          })
        : await backend.auth.signIn.email({ email: email.trim(), password })

    // On success the session store updates by itself and <App> switches screens.
    if (result.error) setError(authErrorMessage(result.error))
    setBusy(false)
  }

  function switchMode() {
    setMode(mode === 'signin' ? 'signup' : 'signin')
    setError('')
  }

  const isSignup = mode === 'signup'

  return (
    <main className="auth">
      <h1 className="logo">
        MCU <span>Tracker</span>
      </h1>
      <p className="tagline">Track every Marvel movie and series you have watched.</p>

      <form className="card" onSubmit={handleSubmit}>
        <h2>{isSignup ? 'Create account' : 'Sign in'}</h2>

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
            onChange={(e) => setEmail(e.target.value)}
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
          <button type="button" className="link" onClick={switchMode}>
            {isSignup ? 'Sign in' : 'Create an account'}
          </button>
        </p>
      </form>
    </main>
  )
}

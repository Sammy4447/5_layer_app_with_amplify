import { useState, type FormEvent } from 'react'
import { backend } from '../lib/backend'
import { authErrorMessage } from './authErrorMessage'

/** Opened from the emailed reset link: /?reset=1&token=... */
export function ResetPasswordScreen({
  token,
  onDone,
}: {
  token: string
  onDone: (notice: string) => void
}) {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (password !== confirm) {
      setError('Dono passwords match nahi kar rahe.')
      return
    }
    setBusy(true)
    setError('')
    const { error: resetError } = await backend.auth.resetPassword({ token, newPassword: password })
    setBusy(false)
    if (resetError) {
      setError(authErrorMessage(resetError))
      return
    }
    // A completed reset signs the user out everywhere, so they sign in again.
    await backend.auth.refetch()
    onDone('Password badal gaya. Naye password se sign in kar.')
  }

  return (
    <main className="auth">
      <h1 className="logo">
        MCU <span>Tracker</span>
      </h1>
      <form className="card" onSubmit={handleSubmit}>
        <h2>Choose a new password</h2>
        <label>
          New password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            minLength={8}
            maxLength={128}
            required
          />
        </label>
        <label>
          Confirm new password
          <input
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            autoComplete="new-password"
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
          {busy ? 'Please wait…' : 'Save new password'}
        </button>
        <button type="button" className="link" onClick={() => onDone('')}>
          Cancel
        </button>
      </form>
    </main>
  )
}

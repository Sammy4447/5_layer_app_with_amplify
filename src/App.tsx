import { useEffect, useState } from 'react'
import { isAuthRetryableFetchError } from '@aws-amplifygen3/backend-client-js'
import type { AuthUser } from '@aws-amplifygen3/backend-client-js'
import { AuthScreen } from './auth/AuthScreen'
import { backend, useSession } from './lib/backend'
import './App.css'

export default function App() {
  const { data, isPending, likelySignedIn, error, refetch } = useSession()

  let screen
  if (isPending && likelySignedIn !== false) {
    // First session read still running; storage says the user may be signed in.
    screen = <p className="center muted">Loading…</p>
  } else if (!data && isAuthRetryableFetchError(error)) {
    screen = (
      <div className="center">
        <p>Backend tak nahi pahunch paaye.</p>
        <button type="button" onClick={() => void refetch()}>
          Retry
        </button>
      </div>
    )
  } else if (!data) {
    screen = <AuthScreen />
  } else {
    screen = <Home user={data.user} />
  }

  return (
    <>
      {screen}
      <footer>Fan project for practice. Not affiliated with Marvel or Disney.</footer>
    </>
  )
}

function Home({ user }: { user: AuthUser }) {
  // Phase 3 check that the data API answers for a signed-in user.
  // Phase 4 replaces this with the real list.
  const [titleCount, setTitleCount] = useState<number | null>(null)
  const [dataError, setDataError] = useState('')

  useEffect(() => {
    let cancelled = false
    backend
      .from('titles')
      .select('*', { count: 'exact', head: true })
      .then(({ count, error }) => {
        if (cancelled) return
        if (error) setDataError(error.message)
        else setTitleCount(count)
      })
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <>
      <header className="topbar">
        <span className="logo small">
          MCU <span>Tracker</span>
        </span>
        <span className="user">{user.name || user.email}</span>
        <button type="button" className="secondary" onClick={() => void backend.auth.signOut()}>
          Log out
        </button>
      </header>

      <main className="home">
        <h1>Welcome, {user.name || user.email}!</h1>
        {dataError ? (
          <p className="error">Data API error: {dataError}</p>
        ) : titleCount === null ? (
          <p className="muted">Database check ho raha hai…</p>
        ) : (
          <p>
            Database mein <strong>{titleCount}</strong> MCU titles hain. Movie list Phase 4 mein
            aayegi.
          </p>
        )}
      </main>
    </>
  )
}

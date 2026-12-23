import { useState } from 'react'
import { isAuthRetryableFetchError } from '@aws-amplifygen3/backend-client-js'
import type { AuthUser } from '@aws-amplifygen3/backend-client-js'
import { AuthScreen } from './auth/AuthScreen'
import { initialAuthLanding } from './auth/authLinks'
import { ResetPasswordScreen } from './auth/ResetPasswordScreen'
import { backend, useSession } from './lib/backend'
import { Tracker } from './titles/Tracker'
import './App.css'

const LANDING_NOTICE: Record<string, string> = {
  verified: 'Email verify ho gaya! Ab sign in kar.',
  'reset-error': 'Reset link expire ho gaya ya pehle use ho chuka hai. "Forgot password?" se naya mangwa.',
}

export default function App() {
  const { data, isPending, likelySignedIn, error, refetch } = useSession()
  const [resetToken, setResetToken] = useState(
    initialAuthLanding?.kind === 'reset' ? initialAuthLanding.token : null,
  )
  const [notice, setNotice] = useState(
    initialAuthLanding ? (LANDING_NOTICE[initialAuthLanding.kind] ?? '') : '',
  )

  let screen
  if (resetToken) {
    screen = (
      <ResetPasswordScreen
        token={resetToken}
        onDone={(message) => {
          setResetToken(null)
          setNotice(message)
        }}
      />
    )
  } else if (isPending && likelySignedIn !== false) {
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
    screen = <AuthScreen notice={notice} />
  } else {
    screen = <Home user={data.user} />
  }

  return (
    <>
      {screen}
      <footer>
        Fan project for practice. Not affiliated with Marvel or Disney.
        <br />
        Posters from <a href="https://www.themoviedb.org/">TMDB</a>. This product uses the TMDB API
        but is not endorsed or certified by TMDB.
      </footer>
    </>
  )
}

function Home({ user }: { user: AuthUser }) {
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
        <Tracker userId={user.id} />
      </main>
    </>
  )
}

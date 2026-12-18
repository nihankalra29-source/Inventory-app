import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'

// When Google sign-in is rejected (e.g. the account has no user in Supabase and
// sign-ups are off), Supabase redirects back with the reason in the URL.
function readRedirectError() {
  const params = new URLSearchParams(window.location.search)
  const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''))
  return params.get('error_description') || hash.get('error_description') || null
}

export default function Login() {
  const { user } = useAuth()
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const redirectError = readRedirectError()
    if (redirectError) {
      setError(`Sign-in was refused: ${redirectError.replace(/\+/g, ' ')}. Ask an admin to add your Google email.`)
      window.history.replaceState({}, '', window.location.pathname)
    }
  }, [])

  if (user) return <Navigate to="/" replace />

  async function handleGoogle() {
    setSubmitting(true)
    setError(null)
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/login`,
          queryParams: { prompt: 'select_account' },
        },
      })
      if (error) {
        setError(error.message)
        setSubmitting(false)
      }
      // On success the browser navigates to Google, so no further state to reset.
    } catch (err) {
      setError(`Could not reach the server (${err.message}). Check your internet connection and try again.`)
      setSubmitting(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-form">
        <h1>Inventory Management</h1>
        {error && <p className="error">{error}</p>}
        <button type="button" onClick={handleGoogle} disabled={submitting}>
          {submitting ? 'Redirecting to Google…' : 'Sign in with Google'}
        </button>
        <p className="hint">Access is invite-only. An admin must add your Google email first — there is no self sign-up.</p>
      </div>
    </div>
  )
}

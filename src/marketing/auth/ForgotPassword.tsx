import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../../lib/routes'
import { supabase } from '../../lib/supabase'
import { authErrorMessage, authRedirectUrl } from '../../lib/authHelpers'
import { AuthCard, Field, Notice, linkClasses, submitClasses } from './authUi'

/**
 * Passwort vergessen: Reset-Link anfordern.
 *
 * **Die Erfolgsmeldung ist absichtlich neutral** („falls ein Konto existiert").
 * Supabase verrät ebenfalls nicht, ob es die Adresse kennt — die Seite darf es
 * auch nicht, sonst ließe sich ausprobieren, wer hier ein Konto hat. Echte
 * Fehler (zu viele Mails, Adresse für den Versand nicht freigegeben) werden
 * dagegen gezeigt: die verraten nichts über Konten und erklären, warum keine
 * Mail kommt.
 */
export function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: authRedirectUrl(ROUTES.resetPassword),
    })
    setLoading(false)
    if (error) { setError(authErrorMessage(error)); return }
    setSent(true)
  }

  return (
    <AuthCard title="Reset password" subtitle="We'll email you a link to choose a new one.">
      {sent ? (
        <Notice>
          If an account exists for <strong className="text-coffee-cream">{email}</strong>, a reset
          link is on its way. It is valid for one hour — check your spam folder if it doesn't show up.
        </Notice>
      ) : (
        <form className="mt-7 space-y-4" onSubmit={handleSubmit}>
          <Field label="Email" type="email" value={email} onChange={setEmail}
            placeholder="you@example.com" autoComplete="email" />
          {error && <p className="text-sm text-coffee-danger">{error}</p>}
          <button type="submit" disabled={loading || !email} className={submitClasses}>
            {loading ? '…' : 'Send reset link'}
          </button>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-coffee-muted">
        Remembered it?{' '}
        <Link to={ROUTES.login} className={linkClasses}>Log in</Link>
      </p>
    </AuthCard>
  )
}

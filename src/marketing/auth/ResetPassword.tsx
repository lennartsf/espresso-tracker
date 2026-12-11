import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ROUTES } from '../../lib/routes'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../lib/AuthContext'
import { authErrorMessage } from '../../lib/authHelpers'
import { AuthCard, Field, linkClasses, submitClasses } from './authUi'

/** Supabases Standard-Mindestlänge. Hier vorab geprüft, damit die Meldung
 *  kommt, bevor ein Request rausgeht; der Server bleibt die letzte Instanz. */
const MIN_PASSWORD = 6

/**
 * Ziel des Links in der Reset-Mail: neues Passwort setzen.
 *
 * **Woran die Seite einen gültigen Link erkennt:** an der Session, nicht an der
 * URL. Supabase liest das Token beim Start der App selbst aus dem Link, legt
 * eine Session an und LEERT danach `location.hash` — wenn diese Seite rendert,
 * ist vom Link nichts mehr zu sehen. `useAuth().loading` wird erst `false`,
 * nachdem genau dieser Schritt durch ist (`getSession` wartet darauf). Danach
 * gilt: Session da → Formular; keine Session → Link ungültig oder abgelaufen.
 *
 * Ein bereits eingeloggter Nutzer sieht hier ebenfalls das Formular. Das ist in
 * Ordnung: er ist angemeldet und darf sein Passwort ändern.
 */
export function ResetPassword() {
  const { session, loading } = useAuth()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (password.length < MIN_PASSWORD) {
      setError(`Use at least ${MIN_PASSWORD} characters.`)
      return
    }
    if (password !== confirm) {
      setError("The two passwords don't match.")
      return
    }
    setSaving(true)
    const { error } = await supabase.auth.updateUser({ password })
    setSaving(false)
    if (error) { setError(authErrorMessage(error)); return }
    navigate(ROUTES.app, { replace: true })
  }

  if (loading) {
    return <AuthCard title="Choose a new password" subtitle="Checking your link…">{null}</AuthCard>
  }

  if (!session) {
    return (
      <AuthCard title="Link expired" subtitle="This reset link is invalid or has already been used.">
        <p className="mt-6 text-sm text-coffee-muted">
          Reset links work once and expire after an hour.{' '}
          <Link to={ROUTES.forgotPassword} className={linkClasses}>Request a new link</Link>
        </p>
      </AuthCard>
    )
  }

  return (
    <AuthCard title="Choose a new password" subtitle={`For ${session.user.email ?? 'your account'}.`}>
      <form className="mt-7 space-y-4" onSubmit={handleSubmit}>
        <Field label="New password" type="password" value={password} onChange={setPassword}
          placeholder="••••••••" autoComplete="new-password" />
        <Field label="Repeat new password" type="password" value={confirm} onChange={setConfirm}
          placeholder="••••••••" autoComplete="new-password" />
        {error && <p className="text-sm text-coffee-danger">{error}</p>}
        <button type="submit" disabled={saving || !password || !confirm} className={submitClasses}>
          {saving ? '…' : 'Save password'}
        </button>
      </form>
    </AuthCard>
  )
}

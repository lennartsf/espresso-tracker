import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ROUTES } from '../../lib/routes'
import { supabase } from '../../lib/supabase'
import { authErrorMessage, authRedirectUrl } from '../../lib/authHelpers'
import { AuthCard, Field, Notice, linkClasses, submitClasses } from './authUi'

/**
 * Login und Registrierung.
 *
 * **Muss mit „Confirm email" AN und AUS funktionieren.** Ist die Bestätigung
 * aus, liefert `signUp` sofort eine Session und es geht direkt in die App. Ist
 * sie an, kommt KEINE Session — vorher navigierte die Seite trotzdem nach
 * `/app`, `ProtectedRoute` schickte zurück zum Login, und der neue Nutzer stand
 * ohne jede Erklärung wieder am Anfang. Jetzt erscheint der Hinweis aufs
 * Postfach, mit der Möglichkeit, die Mail erneut zu schicken.
 */
export function AuthForm({ mode }: { mode: 'login' | 'signup' }) {
  const isSignup = mode === 'signup'
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [unconfirmed, setUnconfirmed] = useState(false)
  const [awaitingConfirmation, setAwaitingConfirmation] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setUnconfirmed(false)
    setLoading(true)

    if (isSignup) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: authRedirectUrl(ROUTES.app) },
      })
      setLoading(false)
      if (error) { setError(authErrorMessage(error)); return }
      // Keine Session = Bestätigung erforderlich. Auch bei einer bereits
      // registrierten Adresse antwortet Supabase so (ohne Fehler, damit sich
      // nicht ausforschen lässt, wer ein Konto hat) — der Hinweis passt dann
      // ebenfalls.
      if (!data.session) { setAwaitingConfirmation(true); return }
      navigate(ROUTES.app)
      return
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setLoading(false)
    if (error) {
      setError(authErrorMessage(error))
      setUnconfirmed(error.code === 'email_not_confirmed')
      return
    }
    navigate(ROUTES.app)
  }

  if (awaitingConfirmation) {
    return (
      <AuthCard title="Check your inbox" subtitle="One more step to start tracking.">
        <Notice>
          We sent a confirmation link to <strong className="text-coffee-cream">{email}</strong>.
          Open it to activate your account — it brings you straight into the app.
        </Notice>
        <ResendConfirmation email={email} />
        <p className="mt-6 text-center text-sm text-coffee-muted">
          Already confirmed?{' '}
          <Link to={ROUTES.login} className={linkClasses}>Log in</Link>
        </p>
      </AuthCard>
    )
  }

  return (
    <AuthCard
      title={isSignup ? 'Create account' : 'Welcome back'}
      subtitle={isSignup ? 'Start tracking your shots.' : 'Sign in to your tracker.'}
    >
      <form className="mt-7 space-y-4" onSubmit={handleSubmit}>
        <Field label="Email" type="email" value={email} onChange={setEmail}
          placeholder="you@example.com" autoComplete="email" />
        <Field label="Password" type="password" value={password} onChange={setPassword}
          placeholder="••••••••" autoComplete={isSignup ? 'new-password' : 'current-password'} />
        {!isSignup && (
          <p className="-mt-2 text-right text-sm">
            <Link to={ROUTES.forgotPassword} className={linkClasses}>Forgot password?</Link>
          </p>
        )}
        {error && <p className="text-sm text-coffee-danger">{error}</p>}
        <button type="submit" disabled={loading || !email || !password} className={submitClasses}>
          {loading ? '…' : isSignup ? 'Sign up' : 'Log in'}
        </button>
      </form>

      {unconfirmed && <ResendConfirmation email={email} />}

      <p className="mt-6 text-center text-sm text-coffee-muted">
        {isSignup ? 'Already have an account?' : 'No account yet?'}{' '}
        <Link to={isSignup ? ROUTES.login : ROUTES.signup} className={linkClasses}>
          {isSignup ? 'Log in' : 'Sign up'}
        </Link>
      </p>
    </AuthCard>
  )
}

/** Bestätigungsmail erneut schicken. Der eingebaute Versand von Supabase
 *  erlaubt nur 2 Mails pro Stunde — die Fehlermeldung sagt das dann dazu. */
function ResendConfirmation({ email }: { email: string }) {
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle')
  const [error, setError] = useState('')

  async function resend() {
    setError('')
    setState('sending')
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email,
      options: { emailRedirectTo: authRedirectUrl(ROUTES.app) },
    })
    if (error) { setError(authErrorMessage(error)); setState('idle'); return }
    setState('sent')
  }

  return (
    <div className="mt-4 text-center text-sm">
      {state === 'sent' ? (
        <p role="status" className="text-coffee-muted">Sent again — check your inbox (and spam folder).</p>
      ) : (
        <button type="button" onClick={resend} disabled={state === 'sending'}
          className={`${linkClasses} disabled:opacity-50`}>
          {state === 'sending' ? 'Sending…' : 'Resend confirmation email'}
        </button>
      )}
      {error && <p className="mt-2 text-coffee-danger">{error}</p>}
    </div>
  )
}

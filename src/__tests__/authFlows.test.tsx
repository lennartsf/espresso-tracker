import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, vi } from 'vitest'
import type { ReactNode } from 'react'

/**
 * Login und Konten (2026-12-11): Registrierung mit und ohne E-Mail-Bestätigung,
 * Passwort-Reset, und die Umleitung für Reset-Links, die auf der falschen Seite
 * ankommen.
 */

const auth = vi.hoisted(() => ({
  signUp: vi.fn(),
  signInWithPassword: vi.fn(),
  resend: vi.fn(),
  resetPasswordForEmail: vi.fn(),
  updateUser: vi.fn(),
}))
vi.mock('../lib/supabase', () => ({ supabase: { auth } }))

const authState = vi.hoisted(() => ({ value: { session: null as unknown, loading: false } }))
vi.mock('../lib/AuthContext', () => ({ useAuth: () => authState.value }))

import { AuthForm } from '../marketing/auth/AuthForm'
import { ForgotPassword } from '../marketing/auth/ForgotPassword'
import { ResetPassword } from '../marketing/auth/ResetPassword'
import { RecoveryRedirect } from '../components/RecoveryRedirect'
import { isRecoveryHash } from '../lib/recoveryLink'
import { authErrorMessage } from '../lib/authHelpers'

beforeEach(() => {
  for (const fn of Object.values(auth)) fn.mockReset()
  authState.value = { session: null, loading: false }
})

/** Rendert `ui` unter `path` und zeigt für die Zielseiten einen Marker. */
function renderAt(path: string, ui: ReactNode) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path={path} element={ui} />
        <Route path="/app" element={<p>APP</p>} />
        <Route path="/reset-password" element={<p>RESET PAGE</p>} />
        <Route path="*" element={<p>OTHER</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

function fill(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
}

const apiError = (code: string, message = code) => ({ code, message, status: 400 })

// ── Registrierung ───────────────────────────────────────────────────────────

test('Bestaetigung erforderlich: Hinweis aufs Postfach statt Sprung in die App', async () => {
  auth.signUp.mockResolvedValue({ data: { session: null, user: { id: 'u' } }, error: null })
  renderAt('/signup', <AuthForm mode="signup" />)
  fill('Email', 'a@b.de')
  fill('Password', 'secret123')
  fireEvent.click(screen.getByRole('button', { name: 'Sign up' }))

  expect(await screen.findByText('Check your inbox')).toBeInTheDocument()
  expect(screen.queryByText('APP')).not.toBeInTheDocument()
  const opts = auth.signUp.mock.calls[0][0].options
  expect(opts.emailRedirectTo).toMatch(/\/app$/)
})

test('ohne Bestaetigung geht es direkt in die App', async () => {
  auth.signUp.mockResolvedValue({ data: { session: { user: {} }, user: {} }, error: null })
  renderAt('/signup', <AuthForm mode="signup" />)
  fill('Email', 'a@b.de')
  fill('Password', 'secret123')
  fireEvent.click(screen.getByRole('button', { name: 'Sign up' }))

  expect(await screen.findByText('APP')).toBeInTheDocument()
})

test('Bestaetigungsmail laesst sich erneut schicken', async () => {
  auth.signUp.mockResolvedValue({ data: { session: null, user: {} }, error: null })
  auth.resend.mockResolvedValue({ error: null })
  renderAt('/signup', <AuthForm mode="signup" />)
  fill('Email', 'a@b.de')
  fill('Password', 'secret123')
  fireEvent.click(screen.getByRole('button', { name: 'Sign up' }))
  fireEvent.click(await screen.findByRole('button', { name: 'Resend confirmation email' }))

  expect(await screen.findByText(/Sent again/)).toBeInTheDocument()
  expect(auth.resend).toHaveBeenCalledWith(expect.objectContaining({ type: 'signup', email: 'a@b.de' }))
})

// ── Login ───────────────────────────────────────────────────────────────────

test('unbestaetigte Adresse: klare Meldung und erneut senden', async () => {
  auth.signInWithPassword.mockResolvedValue({ data: {}, error: apiError('email_not_confirmed') })
  renderAt('/login', <AuthForm mode="login" />)
  fill('Email', 'a@b.de')
  fill('Password', 'secret123')
  fireEvent.click(screen.getByRole('button', { name: 'Log in' }))

  expect(await screen.findByText(/confirm your email address first/)).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Resend confirmation email' })).toBeInTheDocument()
})

test('der Login verlinkt „Forgot password?", die Registrierung nicht', () => {
  const { unmount } = renderAt('/login', <AuthForm mode="login" />)
  expect(screen.getByRole('link', { name: 'Forgot password?' })).toHaveAttribute('href', '/forgot-password')
  unmount()
  renderAt('/signup', <AuthForm mode="signup" />)
  expect(screen.queryByRole('link', { name: 'Forgot password?' })).not.toBeInTheDocument()
})

// ── Passwort vergessen ──────────────────────────────────────────────────────

test('Reset-Link anfordern: Ziel ist /reset-password, Meldung verraet nichts ueber Konten', async () => {
  auth.resetPasswordForEmail.mockResolvedValue({ data: {}, error: null })
  renderAt('/forgot-password', <ForgotPassword />)
  fill('Email', 'a@b.de')
  fireEvent.click(screen.getByRole('button', { name: 'Send reset link' }))

  expect(await screen.findByText(/If an account exists/)).toBeInTheDocument()
  const [email, opts] = auth.resetPasswordForEmail.mock.calls[0]
  expect(email).toBe('a@b.de')
  expect(opts.redirectTo).toMatch(/\/reset-password$/)
})

test('Versandgrenze erreicht: verstaendliche Meldung, keine Erfolgsmeldung', async () => {
  auth.resetPasswordForEmail.mockResolvedValue({ data: {}, error: apiError('over_email_send_rate_limit') })
  renderAt('/forgot-password', <ForgotPassword />)
  fill('Email', 'a@b.de')
  fireEvent.click(screen.getByRole('button', { name: 'Send reset link' }))

  expect(await screen.findByText(/try again in an hour/)).toBeInTheDocument()
  expect(screen.queryByText(/If an account exists/)).not.toBeInTheDocument()
})

// ── Neues Passwort setzen ───────────────────────────────────────────────────

test('ohne Session ist der Link abgelaufen — mit Weg zu einem neuen', () => {
  renderAt('/reset-password', <ResetPassword />)
  expect(screen.getByText('Link expired')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Request a new link' })).toHaveAttribute('href', '/forgot-password')
})

test('waehrend Supabase den Link noch verarbeitet, kein vorschnelles „abgelaufen"', () => {
  authState.value = { session: null, loading: true }
  renderAt('/reset-password', <ResetPassword />)
  expect(screen.queryByText('Link expired')).not.toBeInTheDocument()
  expect(screen.getByText(/Checking your link/)).toBeInTheDocument()
})

test('abweichende Wiederholung wird abgefangen, bevor ein Request rausgeht', async () => {
  authState.value = { session: { user: { email: 'a@b.de' } }, loading: false }
  renderAt('/reset-password', <ResetPassword />)
  fill('New password', 'secret123')
  fill('Repeat new password', 'secret124')
  fireEvent.click(screen.getByRole('button', { name: 'Save password' }))

  expect(await screen.findByText(/don't match/)).toBeInTheDocument()
  expect(auth.updateUser).not.toHaveBeenCalled()
})

test('neues Passwort wird gespeichert, dann geht es in die App', async () => {
  authState.value = { session: { user: { email: 'a@b.de' } }, loading: false }
  auth.updateUser.mockResolvedValue({ data: {}, error: null })
  renderAt('/reset-password', <ResetPassword />)
  fill('New password', 'secret123')
  fill('Repeat new password', 'secret123')
  fireEvent.click(screen.getByRole('button', { name: 'Save password' }))

  expect(await screen.findByText('APP')).toBeInTheDocument()
  expect(auth.updateUser).toHaveBeenCalledWith({ password: 'secret123' })
})

// ── Reset-Link auf der falschen Seite ───────────────────────────────────────

test('isRecoveryHash erkennt nur echte Reset-Links', () => {
  expect(isRecoveryHash('#access_token=x&expires_in=3600&type=recovery')).toBe(true)
  expect(isRecoveryHash('#type=recovery&access_token=x')).toBe(true)
  expect(isRecoveryHash('#access_token=x&type=signup')).toBe(false)
  expect(isRecoveryHash('#xtype=recovery')).toBe(false)
  expect(isRecoveryHash('')).toBe(false)
})

test('wer per Reset-Link auf der Startseite landet, kommt zum Formular', async () => {
  render(
    <MemoryRouter initialEntries={['/']}>
      <RecoveryRedirect active />
      <Routes>
        <Route path="/" element={<p>LANDING</p>} />
        <Route path="/reset-password" element={<p>RESET PAGE</p>} />
      </Routes>
    </MemoryRouter>,
  )
  expect(await screen.findByText('RESET PAGE')).toBeInTheDocument()
})

test('ohne Reset-Link passiert nichts', () => {
  render(
    <MemoryRouter initialEntries={['/']}>
      <RecoveryRedirect active={false} />
      <Routes>
        <Route path="/" element={<p>LANDING</p>} />
        <Route path="/reset-password" element={<p>RESET PAGE</p>} />
      </Routes>
    </MemoryRouter>,
  )
  expect(screen.getByText('LANDING')).toBeInTheDocument()
})

// ── Fehlermeldungen ─────────────────────────────────────────────────────────

test('authErrorMessage uebersetzt die Codes, die sonst ratlos lassen', () => {
  expect(authErrorMessage(apiError('email_address_not_authorized'))).toMatch(/contact the site owner/)
  expect(authErrorMessage(apiError('invalid_credentials'))).toBe('Email or password is incorrect.')
  expect(authErrorMessage({ message: 'Something else' })).toBe('Something else')
})


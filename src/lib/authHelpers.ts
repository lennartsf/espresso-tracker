/**
 * Kleine Helfer für die Auth-Seiten (Login, Signup, Passwort-Reset).
 */

/**
 * Absolute Ziel-URL für Links in Auth-E-Mails (Bestätigung, Passwort-Reset).
 *
 * Aus `window.location.origin` gebaut, damit derselbe Code lokal, in
 * Vercel-Vorschauen und live funktioniert. **Supabase leitet aber nur auf URLs
 * weiter, die unter Authentication → URL Configuration → Redirect URLs
 * freigegeben sind** — sonst landet der Link auf der „Site URL". Steht dort ein
 * falscher Wert, kommt der Reset-Link nie auf `/reset-password` an.
 */
export function authRedirectUrl(path: string): string {
  return `${window.location.origin}${path}`
}

/** Was die Auth-API zurückgibt, soweit es uns interessiert. */
interface AuthErrorLike {
  message: string
  code?: string
  status?: number
}

/**
 * Lesbare Meldung zu einem Supabase-Auth-Fehler.
 *
 * Die Codes, die hier eigene Texte bekommen, sind die, bei denen die
 * Originalmeldung den Nutzer ratlos ließe. Zwei davon hängen am E-Mail-Versand:
 * Supabases eingebauter Versand stellt **nur an Mitglieder des Supabase-Teams**
 * zu und höchstens **2 Mails pro Stunde**. Ohne eigenen SMTP-Server schlagen
 * Bestätigungs- und Reset-Mails für alle anderen fehl.
 */
export function authErrorMessage(error: AuthErrorLike): string {
  switch (error.code) {
    case 'over_email_send_rate_limit':
      return 'Too many emails sent in a short time. Please try again in an hour.'
    case 'email_address_not_authorized':
      return "We can't send email to this address yet. Please contact the site owner."
    case 'over_request_rate_limit':
      return 'Too many attempts. Please wait a moment and try again.'
    case 'email_not_confirmed':
      return 'Please confirm your email address first — check your inbox for the link.'
    case 'invalid_credentials':
      return 'Email or password is incorrect.'
    case 'same_password':
      return 'The new password must be different from the old one.'
    case 'weak_password':
      return error.message || 'Please choose a stronger password.'
    default:
      return error.message
  }
}

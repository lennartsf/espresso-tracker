import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ROUTES } from '../lib/routes'
import { openedFromRecoveryLink } from '../lib/recoveryLink'

/**
 * Schickt einen Besucher, der über einen Passwort-Reset-Link kam, zum
 * Formular — egal, auf welcher Seite Supabase ihn abgesetzt hat. Begründung in
 * `lib/recoveryLink.ts`. Läuft nur einmal beim Start: wer danach woanders
 * hinklickt, wird nicht zurückgeholt.
 *
 * `active` ist nur für Tests überschreibbar.
 */
export function RecoveryRedirect({ active = openedFromRecoveryLink }: { active?: boolean }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()

  useEffect(() => {
    if (active && pathname !== ROUTES.resetPassword) {
      navigate(ROUTES.resetPassword, { replace: true })
    }
    // Absichtlich nur beim Mount — siehe oben.
  }, [])

  return null
}

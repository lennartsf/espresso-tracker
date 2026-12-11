/**
 * Wurde die App über einen Passwort-Reset-Link geöffnet?
 *
 * Supabase hängt das Token als `#access_token=…&type=recovery` an. Der Client
 * übernimmt es beim Start und **leert danach `location.hash`** — deshalb muss
 * das hier gelesen werden, bevor `createClient` läuft. `lib/supabase.ts`
 * importiert diese Datei als Erstes; ES-Module werten Abhängigkeiten vor dem
 * importierenden Modul aus.
 *
 * Wozu: ist die Ziel-URL in Supabase nicht unter „Redirect URLs" freigegeben,
 * landet der Link nicht auf `/reset-password`, sondern auf der „Site URL". Der
 * Nutzer wäre dann still eingeloggt, ohne je nach einem neuen Passwort gefragt
 * zu werden — und beim nächsten Login stünde er wieder vor demselben Problem.
 * `RecoveryRedirect` in `App.tsx` schickt ihn mit diesem Flag zum Formular.
 */
export function isRecoveryHash(hash: string): boolean {
  return /(^#|&)type=recovery(&|$)/.test(hash)
}

export const openedFromRecoveryLink: boolean =
  typeof window !== 'undefined' && isRecoveryHash(window.location.hash)

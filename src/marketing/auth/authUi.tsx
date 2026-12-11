import type { ReactNode } from 'react'

/** Gemeinsamer Rahmen aller Auth-Seiten (Login, Signup, Passwort vergessen/neu). */
export function AuthCard({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children: ReactNode
}) {
  return (
    <section className="mx-auto max-w-md px-6 py-24">
      <div className="rounded-3xl border border-coffee-line bg-coffee-surface p-8">
        <h1 className="font-display text-3xl font-semibold text-coffee-cream">{title}</h1>
        <p className="mt-2 text-sm text-coffee-muted">{subtitle}</p>
        {children}
      </div>
    </section>
  )
}

export function Field({
  label, type, value, onChange, placeholder, autoComplete,
}: {
  label: string
  type: string
  value: string
  onChange: (v: string) => void
  placeholder: string
  autoComplete?: string
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-coffee-text">{label}</span>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className="mt-1.5 w-full rounded-xl border border-coffee-field bg-coffee-surface2 px-4 py-3 text-coffee-text placeholder:text-coffee-muted focus:border-coffee-accent focus:outline-none"
      />
    </label>
  )
}

export const submitClasses =
  'w-full rounded-xl bg-coffee-accent px-4 py-3 font-semibold text-coffee-on-accent transition hover:bg-coffee-accent-soft disabled:opacity-50'

export const linkClasses = 'font-semibold text-coffee-accent hover:text-coffee-accent-soft'

/** Hinweis nach einer verschickten Mail. `role="status"`, damit Screenreader
 *  den Wechsel ansagen — sonst passiert für sie nach dem Klick scheinbar nichts. */
export function Notice({ children }: { children: ReactNode }) {
  return (
    <div role="status" className="mt-7 rounded-xl border border-coffee-line bg-coffee-surface2 p-4 text-sm text-coffee-text">
      {children}
    </div>
  )
}

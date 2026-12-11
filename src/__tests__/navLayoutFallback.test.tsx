import { render, renderHook, screen, waitFor, within } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { vi } from 'vitest'
import type { ReactNode } from 'react'
import { useTestUser, TEST_UID } from './helpers/auth'

/**
 * Gemeldet 2026-12-05: auf dem Desktop war die Seitenleiste nach dem ersten
 * Klick leer — nur „Espresso" oben und „Log out" unten.
 *
 * Ursache: `dashboard_layout.nav_layout` existierte in der Datenbank nicht
 * (Migration 2026-09-03 nicht ausgefuehrt). Die Abfrage scheitert, React Query
 * versucht es dreimal (~7 s) und landet in `status: 'error'` mit
 * `data: undefined`. `placeholderData` deckt nur den Ladezustand ab, nicht den
 * Fehler — `Layout` fiel dann auf `[]` zurueck und renderte keinen Eintrag.
 *
 * Die Navigation rahmt jede Seite. Egal warum ihr Fetch scheitert: sie muss
 * mit der Standard-Reihenfolge stehen bleiben.
 */

useTestUser()

// Genau die Antwort, die PostgREST fuer eine fehlende Spalte liefert.
vi.mock('../lib/supabase', () => {
  const missingColumn = {
    data: null,
    error: { code: '42703', message: 'column dashboard_layout.nav_layout does not exist' },
  }
  const chain: Record<string, unknown> = {
    select: () => chain,
    eq: () => chain,
    maybeSingle: () => Promise.resolve(missingColumn),
  }
  return { supabase: { from: () => chain } }
})

vi.mock('../lib/AuthContext', () => ({ useAuth: () => ({ signOut: vi.fn() }) }))
vi.mock('../hooks/useWriteQueue', () => ({ useWriteQueue: () => ({ online: true, pending: 0 }) }))

import { useNavLayout } from '../hooks/useDashboardLayout'
import { Layout } from '../components/Layout'
import { DEFAULT_NAV, NAV_ITEMS } from '../utils/navItems'

const newClient = () =>
  new QueryClient({ defaultOptions: { queries: { retry: false } } })

test('useNavLayout falls back to the default order when the fetch fails', async () => {
  const client = newClient()
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  )
  const { result } = renderHook(() => useNavLayout(), { wrapper })

  await waitFor(() => expect(result.current.isError).toBe(true))
  expect(result.current.data).toEqual(DEFAULT_NAV)
})

test('the sidebar keeps every entry after the nav fetch has failed', async () => {
  const client = newClient()
  const { container } = render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={['/app/shots/new']}>
        <Routes>
          <Route path="/app/*" element={<Layout />}>
            <Route path="*" element={<p>page</p>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )

  // Erst NACH dem Fehlschlag pruefen — vorher hielt schon der Platzhalter die
  // Leiste, und genau dort lag der Fehler nicht.
  await waitFor(() =>
    expect(client.getQueryState(['nav-layout', TEST_UID])?.status).toBe('error'),
  )

  // Die Desktop-Sidebar ist das erste <nav>; die mobile Leiste das zweite.
  const [sidebar, bottomBar] = Array.from(container.querySelectorAll('nav'))
  for (const { label } of NAV_ITEMS) {
    expect(within(sidebar).getByRole('link', { name: label })).toBeInTheDocument()
  }
  // Unten: vier Eintraege plus „More".
  expect(within(bottomBar).getAllByRole('link')).toHaveLength(4)
  expect(screen.getAllByText('More').length).toBeGreaterThan(0)
})

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, vi } from 'vitest'
import { useTestUser, TEST_UID } from './helpers/auth'

const storage = vi.hoisted(() => ({
  upload: vi.fn(),
  remove: vi.fn(),
  getPublicUrl: vi.fn(),
}))

vi.mock('../lib/supabase', () => ({
  supabase: { storage: { from: () => storage } },
}))

import { PhotoUpload } from '../components/PhotoUpload'
import {
  MAX_PHOTO_BYTES,
  PHOTO_MIME_TYPES,
  photoPath,
  storagePathFromPublicUrl,
} from '../utils/photoStorage'

useTestUser()

const BASE = 'https://ref.supabase.co/storage/v1/object/public/coffee-photos/'

beforeEach(() => {
  storage.upload.mockReset().mockResolvedValue({ error: null })
  storage.remove.mockReset().mockResolvedValue({ error: null })
  storage.getPublicUrl.mockReset().mockImplementation((path: string) => ({
    data: { publicUrl: BASE + path },
  }))
})

function pick(container: HTMLElement, file: File) {
  const input = container.querySelector('input[type="file"]') as HTMLInputElement
  fireEvent.change(input, { target: { files: [file] } })
}

const jpeg = (name = 'bag.jpg') => new File(['x'], name, { type: 'image/jpeg' })

// ── Darstellung (unveraendert) ───────────────────────────────────────────────

test('zeigt Initialen-Placeholder ohne Foto', () => {
  render(<PhotoUpload bucket="coffee-photos" value={null} onChange={vi.fn()} name="Ethiopia" />)
  expect(screen.getByText('E')).toBeInTheDocument()
})

test('zeigt Bild wenn value vorhanden', () => {
  render(
    <PhotoUpload bucket="coffee-photos" value="https://example.com/photo.jpg" onChange={vi.fn()} name="Ethiopia" />,
  )
  expect(screen.getByRole('img')).toHaveAttribute('src', 'https://example.com/photo.jpg')
})

test('zeigt Coffee-Icon-Placeholder wenn kein Name angegeben', () => {
  const { container } = render(<PhotoUpload bucket="coffee-photos" value={null} onChange={vi.fn()} />)
  expect(container.querySelector('svg.lucide-coffee')).toBeTruthy()
})

// ── Pfade (Vertrag mit den Storage-Policies) ────────────────────────────────

test('photoPath legt jede Datei in den Ordner des Users', () => {
  expect(photoPath('u-1', 'My Bag (1).jpg', 42)).toBe('u-1/42-My_Bag__1_.jpg')
})

test('storagePathFromPublicUrl gewinnt den vollen Pfad zurueck, nicht nur den Dateinamen', () => {
  expect(storagePathFromPublicUrl(BASE + 'u-1/42-bag.jpg', 'coffee-photos')).toBe('u-1/42-bag.jpg')
  expect(storagePathFromPublicUrl(BASE + 'u-1/42-a%20b.jpg?t=1', 'coffee-photos')).toBe('u-1/42-a b.jpg')
})

test('storagePathFromPublicUrl raet nicht bei fremden URLs', () => {
  expect(storagePathFromPublicUrl(BASE + 'u-1/x.jpg', 'roaster-photos')).toBeNull()
  expect(storagePathFromPublicUrl('https://example.com/photo.jpg', 'coffee-photos')).toBeNull()
})

// ── Upload ──────────────────────────────────────────────────────────────────

test('laedt in den eigenen Ordner hoch und ueberschreibt nie', async () => {
  const onChange = vi.fn()
  const { container } = render(<PhotoUpload bucket="coffee-photos" value={null} onChange={onChange} />)
  pick(container, jpeg())

  await waitFor(() => expect(onChange).toHaveBeenCalled())
  const [path, , opts] = storage.upload.mock.calls[0]
  expect(path.startsWith(`${TEST_UID}/`)).toBe(true)
  expect(opts).toMatchObject({ upsert: false })
  expect(onChange).toHaveBeenCalledWith(BASE + path)
})

test('das alte Foto wird erst nach erfolgreichem Upload geloescht, mit vollem Pfad', async () => {
  const onChange = vi.fn()
  const old = BASE + `${TEST_UID}/1-old.jpg`
  const { container } = render(<PhotoUpload bucket="coffee-photos" value={old} onChange={onChange} />)
  pick(container, jpeg())

  await waitFor(() => expect(onChange).toHaveBeenCalled())
  expect(storage.remove).toHaveBeenCalledWith([`${TEST_UID}/1-old.jpg`])
  expect(storage.upload.mock.invocationCallOrder[0]).toBeLessThan(
    storage.remove.mock.invocationCallOrder[0],
  )
})

test('scheitert der Upload, bleibt das alte Foto erhalten', async () => {
  storage.upload.mockResolvedValue({ error: { message: 'denied' } })
  const onChange = vi.fn()
  const { container } = render(
    <PhotoUpload bucket="coffee-photos" value={BASE + `${TEST_UID}/1-old.jpg`} onChange={onChange} />,
  )
  pick(container, jpeg())

  expect(await screen.findByText('Upload failed')).toBeInTheDocument()
  expect(storage.remove).not.toHaveBeenCalled()
  expect(onChange).not.toHaveBeenCalled()
})

test('falscher Dateityp wird vor dem Upload abgelehnt, mit klarer Meldung', async () => {
  const { container } = render(<PhotoUpload bucket="coffee-photos" value={null} onChange={vi.fn()} />)
  pick(container, new File(['x'], 'photo.heic', { type: 'image/heic' }))

  expect(await screen.findByText(/JPEG, PNG, WebP or GIF/)).toBeInTheDocument()
  expect(storage.upload).not.toHaveBeenCalled()
})

// ── App und Datenbank sagen dasselbe ────────────────────────────────────────

const sql = readFileSync(
  resolve(__dirname, '../../docs/migrations/2026-12-11-storage-policies.sql'),
  'utf-8',
)
// Kommentare raus, damit nur ausgefuehrtes SQL geprueft wird.
const code = sql.replace(/--.*$/gm, '')

test('Typ- und Groessenlimit der Buckets entsprechen denen der App', () => {
  const mimes = code.match(/allowed_mime_types\s*=\s*array\[([^\]]*)\]/)![1]
  const listed = [...mimes.matchAll(/'([^']+)'/g)].map(m => m[1])
  expect(listed.sort()).toEqual([...PHOTO_MIME_TYPES].sort())

  const limit = Number(code.match(/file_size_limit\s*=\s*(\d+)/)![1])
  expect(limit).toBe(MAX_PHOTO_BYTES)
})

test('jede Storage-Policy beschraenkt auf den eigenen Ordner, und es gibt kein update-Recht', () => {
  const policies = code.split(/create policy/i).slice(1)
  expect(policies.length).toBe(3)
  for (const p of policies) {
    expect(p).toMatch(/\(storage\.foldername\(name\)\)\[1\]\s*=\s*\(select auth\.uid\(\)\)::text/)
    expect(p).toMatch(/to authenticated/)
  }
  expect(code).not.toMatch(/for update/i)
})

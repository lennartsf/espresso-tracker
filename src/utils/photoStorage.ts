/**
 * Pfade und Grenzen für Fotos in Supabase Storage.
 *
 * **Die Pfadregel ist ein Vertrag mit der Datenbank.** Die Storage-Policies
 * (`docs/migrations/2026-12-11-storage-policies.sql`) erlauben Hochladen,
 * Lesen und Löschen nur, wenn der erste Ordner des Pfads die eigene User-ID
 * ist. Ein Pfad ohne diesen Ordner wird vom Server abgelehnt — genau so war
 * der Upload vor 2026-12-11 kaputt, nur dass damals gar keine Policy existierte.
 */

/** Gleiche Grenze wie `file_size_limit` an den Buckets. */
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024

/** Gleiche Liste wie `allowed_mime_types` an den Buckets — ein Test hält beide
 *  synchron. HEIC fehlt bewusst: Chrome und Firefox können es nicht anzeigen. */
export const PHOTO_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'] as const

/** `{user_id}/{zeitstempel}-{bereinigter dateiname}` */
export function photoPath(userId: string, fileName: string, now: number = Date.now()): string {
  const safe = fileName.replace(/[^a-zA-Z0-9._-]/g, '_')
  return `${userId}/${now}-${safe}`
}

/**
 * Den Storage-Pfad aus einer öffentlichen URL zurückgewinnen, um die Datei
 * löschen zu können.
 *
 * Vorher nahm die App nur den letzten URL-Abschnitt (`split('/').pop()`). Das
 * ging, solange alle Dateien im Wurzelordner lagen; mit Nutzerordnern hätte es
 * still die falsche Datei (bzw. keine) gelöscht und Waisen hinterlassen.
 *
 * Liefert `null`, wenn die URL nicht in diesen Bucket zeigt — dann wird nichts
 * gelöscht, statt zu raten.
 */
export function storagePathFromPublicUrl(url: string, bucket: string): string | null {
  const marker = `/storage/v1/object/public/${bucket}/`
  const i = url.indexOf(marker)
  if (i === -1) return null
  const rest = url.slice(i + marker.length).split(/[?#]/)[0]
  if (!rest) return null
  try {
    return decodeURIComponent(rest)
  } catch {
    return null
  }
}

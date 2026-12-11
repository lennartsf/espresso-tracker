-- Fotos: jeder Nutzer schreibt nur in seinen eigenen Ordner.
--
-- Ist-Stand vor dieser Migration (gemessen 2026-12-11):
--   * Buckets `coffee-photos` und `roaster-photos`, beide public.
--   * RLS auf storage.objects AN, aber KEINE einzige Policy. Damit wurde jeder
--     Upload abgelehnt — der Foto-Upload war fuer alle kaputt („Upload failed").
--   * 0 Dateien in beiden Buckets, 0 gesetzte photo_url. Es gibt also nichts
--     umzuziehen; die neue Pfadregel gilt ab der ersten Datei.
--
-- Regel: Pfad = `{user_id}/{zeitstempel}-{dateiname}`. Lesen, Hochladen und
-- Loeschen nur im eigenen Ordner. Die App setzt den Pfad in
-- src/utils/photoStorage.ts (`photoPath`).
--
-- Bewusst KEINE update-Policy: die App laedt mit eindeutigem Dateinamen und
-- `upsert: false` hoch, ueberschreibt also nie. Was nicht gebraucht wird, wird
-- nicht erlaubt.
--
-- Bewusst bleiben die Buckets PUBLIC: die Bilder werden ueber die oeffentliche
-- URL angezeigt (`getPublicUrl`), und diese Abrufe laufen nicht durch RLS.
-- Wer die URL kennt, sieht das Foto. Fuer Fotos von Kaffeetueten und Roestereien
-- vertretbar; die Dateinamen enthalten die User-ID und einen Zeitstempel und
-- sind nicht auflistbar (die select-Policy erlaubt nur den eigenen Ordner).
--
-- Kein Datenverlust moeglich: es werden nur Policies angelegt und Limits an den
-- Buckets gesetzt.
--
-- Run in Supabase SQL editor.

-- Lesen (noetig fuer `remove` — Supabase prueft beim Loeschen auch select)
drop policy if exists "photos: own folder select" on storage.objects;
create policy "photos: own folder select"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id in ('coffee-photos', 'roaster-photos')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- Hochladen
drop policy if exists "photos: own folder insert" on storage.objects;
create policy "photos: own folder insert"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id in ('coffee-photos', 'roaster-photos')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- Loeschen
drop policy if exists "photos: own folder delete" on storage.objects;
create policy "photos: own folder delete"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id in ('coffee-photos', 'roaster-photos')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- Serverseitige Grenzen. Die App prueft dasselbe vorher (`MAX_PHOTO_BYTES`,
-- `PHOTO_MIME_TYPES` in src/utils/photoStorage.ts) und kann so eine klare Meldung zeigen —
-- verlassen darf sie sich darauf aber nicht, deshalb steht es hier noch einmal.
-- `PhotoUpload.test.tsx` haelt beide Listen synchron.
-- HEIC fehlt bewusst: Chrome und Firefox koennen es nicht anzeigen. iOS wandelt
-- beim Hochladen ueber ein Datei-Feld ohnehin in JPEG um.
update storage.buckets
  set file_size_limit = 5242880,
      allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
  where id in ('coffee-photos', 'roaster-photos');

-- Kontrolle nach dem Ausfuehren:
--   select policyname, cmd from pg_policies where schemaname = 'storage';
--   select id, public, file_size_limit, allowed_mime_types from storage.buckets;

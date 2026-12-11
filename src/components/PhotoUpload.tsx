import { useRef, useState } from 'react'
import { Coffee, Camera } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { getCurrentUserId } from '../lib/auth'
import { MAX_PHOTO_BYTES, PHOTO_MIME_TYPES, photoPath, storagePathFromPublicUrl } from '../utils/photoStorage'

interface Props {
  bucket: 'coffee-photos' | 'roaster-photos'
  value: string | null
  onChange: (url: string | null) => void
  name?: string
}

export function PhotoUpload({ bucket, value, onChange, name }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > MAX_PHOTO_BYTES) {
      setError('File too large (max 5 MB)')
      return
    }
    // Der Server lehnt andere Typen ohnehin ab (Bucket-Limit) — hier vorher
    // pruefen, damit eine verstaendliche Meldung statt „Upload failed" kommt.
    if (!(PHOTO_MIME_TYPES as readonly string[]).includes(file.type)) {
      setError('Use a JPEG, PNG, WebP or GIF image')
      return
    }
    const uid = getCurrentUserId()
    if (!uid) {
      setError('Please log in again')
      return
    }
    setError('')
    setUploading(true)

    // Eindeutiger Name, `upsert: false`: es wird nie ueberschrieben, und die
    // Storage-Policies brauchen deshalb kein update-Recht.
    const path = photoPath(uid, file.name)
    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(path, file, { upsert: false, contentType: file.type })

    if (uploadError) {
      setError('Upload failed')
      setUploading(false)
      return
    }

    const { data } = supabase.storage.from(bucket).getPublicUrl(path)
    if (!data?.publicUrl) {
      setError('Upload failed')
      setUploading(false)
      return
    }

    // Das alte Foto erst NACH dem erfolgreichen Upload entfernen. Vorher lief es
    // umgekehrt: scheiterte der Upload, war das alte Bild geloescht, die
    // gespeicherte URL zeigte aber weiter darauf.
    const oldPath = value ? storagePathFromPublicUrl(value, bucket) : null
    if (oldPath) await supabase.storage.from(bucket).remove([oldPath])

    onChange(data.publicUrl)
    setUploading(false)
    e.target.value = ''
  }

  async function handleRemove(e: React.MouseEvent) {
    e.stopPropagation()
    if (!value) return
    const path = storagePathFromPublicUrl(value, bucket)
    if (path) {
      const { error } = await supabase.storage.from(bucket).remove([path])
      if (error) {
        setError('Could not remove photo.')
        return
      }
    }
    onChange(null)
  }

  const initial = name?.[0]?.toUpperCase()

  return (
    <div className="flex-shrink-0">
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); inputRef.current?.click() } }}
        className="relative rounded-lg overflow-hidden cursor-pointer group"
        style={{ width: 52, height: 52 }}
      >
        {value ? (
          <img src={value} alt={name ?? 'photo'} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-coffee-surface2 flex items-center justify-center text-coffee-muted">
            {initial ? <span className="font-bold text-lg">{initial}</span> : <Coffee size={20} />}
          </div>
        )}

        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          {uploading ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <Camera size={18} className="text-white" />
          )}
        </div>

        {value && !uploading && (
          <button
            type="button"
            onClick={handleRemove}
            aria-label="Remove photo"
            className="absolute top-0.5 right-0.5 w-5 h-5 bg-black/50 rounded-full flex items-center justify-center text-white text-xs opacity-0 group-hover:opacity-100 transition-opacity leading-none"
          >
            ×
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFile}
        className="hidden"
      />

      {error && <p className="text-xs text-coffee-danger mt-1 w-14">{error}</p>}
    </div>
  )
}

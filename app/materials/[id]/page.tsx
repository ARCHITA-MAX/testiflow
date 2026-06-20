import type { Material } from '@/types/database'
import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'

function getYouTubeId(url: string) {
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/)
  return match?.[1] ?? null
}

export default async function MaterialDetailPage({ params }: { params: { id: string } }) {
  const supabase = await createClient()

  const { data: materialRaw } = await supabase
    .from('materials')
    .select('*')
    .eq('id', params.id)
    .eq('is_approved', true)
    .single()

  const material = materialRaw as Material | null

  if (!material) notFound()

  // Increment view count
  //await supabase
    //.from('materials')
    //.update({ view_count: (material.view_count ?? 0) + 1 })
    //.eq('id', params.id)

  // Signed URL for PDFs
  let signedUrl: string | null = null
  if ((material.resource_type === 'pdf' || material.resource_type === 'notes') && material.file_path) {
    const { data } = await supabase.storage
      .from('materials')
      .createSignedUrl(material.file_path, 3600)
    signedUrl = data?.signedUrl ?? null
  }

  const ytId = material.youtube_url ? getYouTubeId(material.youtube_url) : null

  const levelColor: Record<string, string> = {
    beginner:     'text-green-400 bg-green-950/30 border-green-900/30',
    intermediate: 'text-yellow-400 bg-yellow-950/30 border-yellow-900/30',
    advanced:     'text-red-400 bg-red-950/30 border-red-900/30',
  }

  return (
    <div className="p-8 max-w-4xl">
      <Link
        href={`/materials?domain=${encodeURIComponent(material.domain)}`}
        className="text-slate-500 hover:text-white text-sm transition-colors mb-6 inline-flex items-center gap-1"
      >
        ← {material.domain}
      </Link>

      {/* YouTube embed */}
      {ytId && (
        <div className="mb-6 rounded-xl overflow-hidden border border-surface-border aspect-video">
          <iframe
            src={`https://www.youtube.com/embed/${ytId}`}
            title={material.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full"
          />
        </div>
      )}

      {/* Info card */}
      <div className="card mb-4">
        <div className="flex items-start justify-between gap-4 mb-3">
          <h1 className="text-xl font-semibold text-white">{material.title}</h1>
          <span className={`badge border shrink-0 text-xs ${levelColor[material.difficulty]}`}>
            {material.difficulty}
          </span>
        </div>

        {material.description && (
          <p className="text-slate-400 text-sm mb-4">{material.description}</p>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm mb-4">
          <Info label="Domain"   value={material.domain} />
          <Info label="Topic"    value={material.topic} />
          <Info label="Type"     value={material.resource_type} />
          {material.duration_mins && <Info label="Duration" value={`${material.duration_mins} min`} />}
          <Info label="Views"    value={String(material.view_count)} />
        </div>

        {/* Action buttons */}
        <div className="flex gap-3 flex-wrap">
          {material.resource_type === 'video' && material.youtube_url && (
            <a href={material.youtube_url} target="_blank" rel="noopener noreferrer" className="btn-ghost text-sm">
              ↗ Open on YouTube
            </a>
          )}
          {(material.resource_type === 'pdf' || material.resource_type === 'notes') && signedUrl && (
            <>
              <a href={signedUrl} target="_blank" rel="noopener noreferrer" className="btn-primary text-sm">
                📄 View PDF
              </a>
              <a href={signedUrl} download className="btn-ghost text-sm">↓ Download</a>
            </>
          )}
          {material.resource_type === 'article' && material.external_url && (
            <a href={material.external_url} target="_blank" rel="noopener noreferrer" className="btn-primary text-sm">
              Open resource →
            </a>
          )}
        </div>
      </div>

      {/* More from same topic */}
      <MoreResources domain={material.domain} topic={material.topic} currentId={material.id} />
    </div>
  )
}

async function MoreResources({ domain, topic, currentId }: { domain: string; topic: string; currentId: string }) {
  const supabase = await createClient()
  const { data } = await supabase
    .from('materials')
    .select('id, title, resource_type, difficulty')
    .eq('domain', domain)
    .eq('topic', topic)
    .eq('is_approved', true)
    .neq('id', currentId)
    .limit(4)

  if (!data?.length) return null

  return (
    <div className="card">
      <p className="text-xs font-medium text-slate-400 mb-3">More on {topic}</p>
      <div className="space-y-2">
        {data.map(m => (
          <Link key={m.id} href={`/materials/${m.id}`}
            className="flex items-center justify-between p-3 bg-surface-muted rounded-lg hover:bg-surface-border transition-all text-sm">
            <span className="text-slate-300 hover:text-white">{m.title}</span>
            <span className="text-xs text-slate-500 capitalize">{m.resource_type}</span>
          </Link>
        ))}
      </div>
    </div>
  )
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-surface-muted rounded-lg px-3 py-2">
      <div className="text-xs text-slate-500 mb-0.5">{label}</div>
      <div className="text-sm text-white capitalize">{value}</div>
    </div>
  )
}

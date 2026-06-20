import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import type { Material } from '@/types/database'

const DOMAINS = [
  { value: '', label: 'All Domains', icon: '🌐' },
  { value: 'Web Development', label: 'Web Dev', icon: '💻' },
  { value: 'Core CS (DSA, OS, DBMS, CN)', label: 'Core CS', icon: '🧮' },
  { value: 'AI / ML', label: 'AI / ML', icon: '🤖' },
  { value: 'Data Science', label: 'Data Science', icon: '📊' },
  { value: 'Cloud & DevOps', label: 'Cloud & DevOps', icon: '☁️' },
  { value: 'Cybersecurity', label: 'Cybersecurity', icon: '🔒' },
  { value: 'Android / iOS', label: 'Mobile', icon: '📱' },
]

const TYPES = [
  { value: '', label: 'All Types' },
  { value: 'video', label: '🎥 Videos' },
  { value: 'pdf', label: '📄 PDFs' },
  { value: 'article', label: '🔗 Articles' },
  { value: 'notes', label: '📝 Notes' },
]

const LEVELS = [
  { value: '', label: 'All Levels' },
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
]

export default async function MaterialsPage({
  searchParams,
}: {
  searchParams: { domain?: string; type?: string; difficulty?: string; topic?: string }
}) {
  const supabase = await createClient()

  let query = supabase
    .from('materials')
    .select('*')
    .eq('is_approved', true)
    .order('created_at', { ascending: false })

  if (searchParams.domain)     query = query.eq('domain', searchParams.domain)
  if (searchParams.type)       query = query.eq('resource_type', searchParams.type)
  if (searchParams.difficulty) query = query.eq('difficulty', searchParams.difficulty)
  if (searchParams.topic)      query = query.ilike('topic', `%${searchParams.topic}%`)

  const { data: materialsRaw } = await query
  const materials = materialsRaw as Material[]

  // Get unique topics for current domain
  const { data: topicsData } = await supabase
    .from('materials')
    .select('topic')
    .eq('is_approved', true)
    .eq('domain', searchParams.domain || '')

const topics = Array.from(new Set(topicsData?.map(t => t.topic) ?? []))
  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-white">Study Hub</h1>
          <p className="text-slate-400 text-sm mt-1">
            {materials?.length ?? 0} resources across all domains
          </p>
        </div>
        <Link href="/materials/upload" className="btn-primary text-sm">
          + Add resource
        </Link>
      </div>

      {/* Domain pills */}
      <div className="flex gap-2 flex-wrap mb-5">
        {DOMAINS.map(d => (
          <Link
            key={d.value}
            href={d.value ? `/materials?domain=${encodeURIComponent(d.value)}` : '/materials'}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium border transition-all ${
              (searchParams.domain ?? '') === d.value
                ? 'bg-brand-600 border-brand-500 text-white'
                : 'bg-surface-card border-surface-border text-slate-400 hover:border-slate-500 hover:text-white'
            }`}
          >
            <span>{d.icon}</span> {d.label}
          </Link>
        ))}
      </div>

      {/* Topic filter (shows when domain selected) */}
      {searchParams.domain && topics.length > 0 && (
        <div className="flex gap-2 flex-wrap mb-5">
          {topics.map(topic => (
            <Link
              key={topic}
              href={`/materials?domain=${encodeURIComponent(searchParams.domain!)}&topic=${encodeURIComponent(topic)}`}
              className={`px-3 py-1.5 rounded-lg text-xs border transition-all ${
                searchParams.topic === topic
                  ? 'bg-brand-900/40 border-brand-700 text-brand-300'
                  : 'bg-surface-muted border-surface-border text-slate-500 hover:text-white hover:border-slate-500'
              }`}
            >
              {topic}
            </Link>
          ))}
        </div>
      )}

      {/* Type + Level filters */}
      <div className="flex gap-4 mb-6 flex-wrap">
        <div className="flex gap-2">
          {TYPES.map(t => (
            <Link
              key={t.value}
              href={buildUrl(searchParams, 'type', t.value)}
              className={`px-3 py-1.5 rounded-lg text-xs border transition-all ${
                (searchParams.type ?? '') === t.value
                  ? 'bg-surface-muted border-slate-500 text-white'
                  : 'border-surface-border text-slate-500 hover:text-white hover:border-slate-500'
              }`}
            >
              {t.label}
            </Link>
          ))}
        </div>

        <div className="flex gap-2">
          {LEVELS.map(l => (
            <Link
              key={l.value}
              href={buildUrl(searchParams, 'difficulty', l.value)}
              className={`px-3 py-1.5 rounded-lg text-xs border transition-all ${
                (searchParams.difficulty ?? '') === l.value
                  ? 'bg-surface-muted border-slate-500 text-white'
                  : 'border-surface-border text-slate-500 hover:text-white hover:border-slate-500'
              }`}
            >
              {l.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Grid */}
      {!materials || materials.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-slate-500 text-sm">No resources found for this filter.</p>
          <Link href="/materials" className="text-brand-400 text-xs mt-2 inline-block">Clear filters</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {(materials as Material[]).map(mat => (
            <ResourceCard key={mat.id} material={mat} />
          ))}
        </div>
      )}
    </div>
  )
}

function buildUrl(params: Record<string, string | undefined>, key: string, value: string) {
  const p = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => { if (v && k !== key) p.set(k, v) })
  if (value) p.set(key, value)
  return `/materials${p.toString() ? '?' + p.toString() : ''}`
}

function ResourceCard({ material }: { material: Material }) {
  const typeConfig: Record<string, { icon: string; color: string; bg: string }> = {
    video:   { icon: '🎥', color: 'text-red-400',   bg: 'bg-red-950/30 border-red-900/30' },
    pdf:     { icon: '📄', color: 'text-orange-400', bg: 'bg-orange-950/30 border-orange-900/30' },
    article: { icon: '🔗', color: 'text-blue-400',   bg: 'bg-blue-950/30 border-blue-900/30' },
    notes:   { icon: '📝', color: 'text-green-400',  bg: 'bg-green-950/30 border-green-900/30' },
  }

  const levelColor: Record<string, string> = {
    beginner:     'text-green-400 bg-green-950/30 border-green-900/30',
    intermediate: 'text-yellow-400 bg-yellow-950/30 border-yellow-900/30',
    advanced:     'text-red-400 bg-red-950/30 border-red-900/30',
  }

  const type = typeConfig[material.resource_type] ?? typeConfig.article

  return (
    <Link href={`/materials/${material.id}`} className="card hover:border-slate-600 transition-all group block">
      {/* Type badge */}
      <div className="flex items-center justify-between mb-3">
        <span className={`badge border text-xs ${type.bg} ${type.color}`}>
          {type.icon} {material.resource_type}
        </span>
        <span className={`badge border text-xs ${levelColor[material.difficulty]}`}>
          {material.difficulty}
        </span>
      </div>

      {/* Title */}
      <h3 className="text-sm font-medium text-white group-hover:text-brand-300 transition-colors line-clamp-2 mb-2">
        {material.title}
      </h3>

      {/* Description */}
      {material.description && (
        <p className="text-xs text-slate-500 line-clamp-2 mb-3">{material.description}</p>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between mt-auto">
        <div>
          <span className="text-xs text-slate-600">{material.topic}</span>
          {material.duration_mins && (
            <span className="text-xs text-slate-600 ml-2">· {material.duration_mins} min</span>
          )}
        </div>
        <span className="text-xs text-slate-600">{material.view_count} views</span>
      </div>
    </Link>
  )
}

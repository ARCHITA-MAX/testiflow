'use client'

import { useEffect, useState, useRef, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { EMPTY_RESUME, type ResumeData, type ResumeEducation, type ResumeExperience, type ResumeProject } from '@/lib/resume-types'
import ResumePreview from '@/components/resume/ResumePreview'
import ImproveButton from '@/components/resume/ImproveButton'
type InputChangeEvent = React.ChangeEvent<HTMLInputElement>
type TextareaChangeEvent = React.ChangeEvent<HTMLTextAreaElement>

function uid() {
  return Math.random().toString(36).slice(2, 10)
}

export default function ResumeBuilderPage() {
  const [data, setData]         = useState<ResumeData>(EMPTY_RESUME)
  const [loading, setLoading]   = useState(true)
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle')
  const [activeSection, setActiveSection] = useState<'info' | 'education' | 'experience' | 'projects' | 'skills'>('info')
  const [exporting, setExporting] = useState(false)
  const saveTimer = useRef<NodeJS.Timeout | null>(null)
  const previewRef = useRef<HTMLDivElement>(null)

  // Load existing resume on mount
  useEffect(() => {
    loadResume()
  }, [])

  async function loadResume() {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setLoading(false); return }

    const { data: resume } = await supabase
      .from('resumes')
      .select('data')
      .eq('user_id', user.id)
      .single()

    if (resume?.data && Object.keys(resume.data).length > 0) {
      setData({ ...EMPTY_RESUME, ...resume.data })
    }
    setLoading(false)
  }

  // Debounced auto-save
  const scheduleSave = useCallback((newData: ResumeData) => {
    setSaveStatus('saving')
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      await supabase.from('resumes').upsert({
        user_id: user.id,
        data: newData,
      }, { onConflict: 'user_id' })
      setSaveStatus('saved')
    }, 1000)
  }, [])

  function update(partial: Partial<ResumeData>) {
    const newData = { ...data, ...partial }
    setData(newData)
    scheduleSave(newData)
  }

  // Education handlers
  function addEducation() {
    update({ education: [...data.education, { id: uid(), institution: '', degree: '', field: '', startYear: '', endYear: '', gpa: '' }] })
  }
  function updateEducation(id: string, partial: Partial<ResumeEducation>) {
    update({ education: data.education.map(e => e.id === id ? { ...e, ...partial } : e) })
  }
  function removeEducation(id: string) {
    update({ education: data.education.filter(e => e.id !== id) })
  }

  // Experience handlers
  function addExperience() {
    update({ experience: [...data.experience, { id: uid(), company: '', role: '', startDate: '', endDate: '', current: false, bullets: [''] }] })
  }
  function updateExperience(id: string, partial: Partial<ResumeExperience>) {
    update({ experience: data.experience.map(e => e.id === id ? { ...e, ...partial } : e) })
  }
  function removeExperience(id: string) {
    update({ experience: data.experience.filter(e => e.id !== id) })
  }
  function addBullet(expId: string) {
    update({ experience: data.experience.map(e => e.id === expId ? { ...e, bullets: [...e.bullets, ''] } : e) })
  }
  function updateBullet(expId: string, idx: number, text: string) {
    update({ experience: data.experience.map(e => e.id === expId ? { ...e, bullets: e.bullets.map((b, i) => i === idx ? text : b) } : e) })
  }
  function removeBullet(expId: string, idx: number) {
    update({ experience: data.experience.map(e => e.id === expId ? { ...e, bullets: e.bullets.filter((_, i) => i !== idx) } : e) })
  }

  // Project handlers
  function addProject() {
    update({ projects: [...data.projects, { id: uid(), name: '', techStack: '', link: '', bullets: [''] }] })
  }
  function updateProject(id: string, partial: Partial<ResumeProject>) {
    update({ projects: data.projects.map(p => p.id === id ? { ...p, ...partial } : p) })
  }
  function removeProject(id: string) {
    update({ projects: data.projects.filter(p => p.id !== id) })
  }
  function addProjectBullet(projId: string) {
    update({ projects: data.projects.map(p => p.id === projId ? { ...p, bullets: [...p.bullets, ''] } : p) })
  }
  function updateProjectBullet(projId: string, idx: number, text: string) {
    update({ projects: data.projects.map(p => p.id === projId ? { ...p, bullets: p.bullets.map((b, i) => i === idx ? text : b) } : p) })
  }
  function removeProjectBullet(projId: string, idx: number) {
    update({ projects: data.projects.map(p => p.id === projId ? { ...p, bullets: p.bullets.filter((_, i) => i !== idx) } : p) })
  }

  async function exportPDF() {
    if (!previewRef.current) return
    setExporting(true)
    try {
      const html2pdf = (await import('html2pdf.js')).default
      await html2pdf()
        .set({
          margin: 0,
          filename: `${data.fullName || 'resume'}_TestiFlow.pdf`,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true },
          jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' },
        })
        .from(previewRef.current)
        .save()
    } catch (err) {
      console.error('PDF export failed:', err)
    }
    setExporting(false)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-slate-500 text-sm">Loading your resume…</div>
      </div>
    )
  }

  const sections = [
    { key: 'info', label: 'Personal Info' },
    { key: 'education', label: 'Education' },
    { key: 'experience', label: 'Experience' },
    { key: 'projects', label: 'Projects' },
    { key: 'skills', label: 'Skills' },
  ] as const

  return (
    <div className="flex h-screen overflow-hidden bg-surface">
      {/* LEFT — Form */}
      <div className="w-[46%] flex flex-col border-r border-surface-border overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-surface-border shrink-0">
          <div>
            <h1 className="text-white font-medium text-sm">Resume Builder</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              {saveStatus === 'saving' && 'Saving…'}
              {saveStatus === 'saved' && '✓ Saved'}
              {saveStatus === 'idle' && 'Auto-saves as you type'}
            </p>
          </div>
          <button
            onClick={exportPDF}
            disabled={exporting}
            className="btn-primary text-xs py-2 px-4 disabled:opacity-50"
          >
            {exporting ? 'Exporting…' : '↓ Download PDF'}
          </button>
        </div>

        {/* Section tabs */}
        <div className="flex border-b border-surface-border shrink-0 overflow-x-auto">
          {sections.map(s => (
            <button key={s.key} onClick={() => setActiveSection(s.key)}
              className={`px-4 py-2.5 text-xs font-medium whitespace-nowrap transition-all border-b-2 ${
                activeSection === s.key
                  ? 'text-white border-brand-500'
                  : 'text-slate-500 border-transparent hover:text-white'
              }`}>
              {s.label}
            </button>
          ))}
        </div>

        {/* Form content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {activeSection === 'info' && (
            <div className="space-y-3">
              <Field label="Full Name">
                <input value={data.fullName} onChange={e => update({ fullName: e.target.value })} className="input-field" placeholder="Archita Agarwal" />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Email">
                  <input value={data.email} onChange={e => update({ email: e.target.value })} className="input-field" placeholder="you@email.com" />
                </Field>
                <Field label="Phone">
                  <input value={data.phone} onChange={e => update({ phone: e.target.value })} className="input-field" placeholder="+91 98765 43210" />
                </Field>
              </div>
              <Field label="Location">
                <input value={data.location} onChange={e => update({ location: e.target.value })} className="input-field" placeholder="Dehradun, India" />
              </Field>
              <div className="grid grid-cols-3 gap-3">
                <Field label="LinkedIn">
                  <input value={data.linkedin} onChange={e => update({ linkedin: e.target.value })} className="input-field" placeholder="linkedin.com/in/..." />
                </Field>
                <Field label="GitHub">
                  <input value={data.github} onChange={e => update({ github: e.target.value })} className="input-field" placeholder="github.com/..." />
                </Field>
                <Field label="Portfolio">
                  <input value={data.portfolio} onChange={e => update({ portfolio: e.target.value })} className="input-field" placeholder="yourname.dev" />
                </Field>
              </div>
              <Field label="Summary">
                <div className="space-y-2">
                  <textarea value={data.summary} onChange={e => update({ summary: e.target.value })} rows={3}
                    className="input-field resize-none" placeholder="2-3 line professional summary..." />
                  <ImproveButton text={data.summary} context="a professional summary section" onImproved={t => update({ summary: t })} />
                </div>
              </Field>
            </div>
          )}

          {activeSection === 'education' && (
            <div className="space-y-3">
              {data.education.map(ed => (
                <div key={ed.id} className="card space-y-2.5">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-medium text-slate-400">Education entry</span>
                    <button onClick={() => removeEducation(ed.id)} className="text-xs text-red-400 hover:text-red-300">Remove</button>
                  </div>
                  <input value={ed.institution} onChange={e => updateEducation(ed.id, { institution: e.target.value })} className="input-field" placeholder="Institution name" />
                  <div className="grid grid-cols-2 gap-2">
                    <input value={ed.degree} onChange={e => updateEducation(ed.id, { degree: e.target.value })} className="input-field" placeholder="Degree (B.Tech)" />
                    <input value={ed.field} onChange={e => updateEducation(ed.id, { field: e.target.value })} className="input-field" placeholder="Field of study" />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <input value={ed.startYear} onChange={e => updateEducation(ed.id, { startYear: e.target.value })} className="input-field" placeholder="Start year" />
                    <input value={ed.endYear} onChange={e => updateEducation(ed.id, { endYear: e.target.value })} className="input-field" placeholder="End year" />
                    <input value={ed.gpa} onChange={e => updateEducation(ed.id, { gpa: e.target.value })} className="input-field" placeholder="GPA" />
                  </div>
                </div>
              ))}
              <button onClick={addEducation} className="btn-ghost w-full text-sm">+ Add Education</button>
            </div>
          )}

          {activeSection === 'experience' && (
            <div className="space-y-3">
              {data.experience.map(exp => (
                <div key={exp.id} className="card space-y-2.5">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-medium text-slate-400">Experience entry</span>
                    <button onClick={() => removeExperience(exp.id)} className="text-xs text-red-400 hover:text-red-300">Remove</button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input value={exp.company} onChange={e => updateExperience(exp.id, { company: e.target.value })} className="input-field" placeholder="Company" />
                    <input value={exp.role} onChange={e => updateExperience(exp.id, { role: e.target.value })} className="input-field" placeholder="Role / Title" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input value={exp.startDate} onChange={e => updateExperience(exp.id, { startDate: e.target.value })} className="input-field" placeholder="Start (e.g. Jun 2025)" />
                    <input value={exp.endDate} onChange={e => updateExperience(exp.id, { endDate: e.target.value })} disabled={exp.current} className="input-field disabled:opacity-50" placeholder="End" />
                  </div>
                  <label className="flex items-center gap-2 text-xs text-slate-400">
                    <input type="checkbox" checked={exp.current} onChange={e => updateExperience(exp.id, { current: e.target.checked })} />
                    Currently working here
                  </label>

                  <div className="space-y-2">
                    <span className="text-xs text-slate-500">Bullet points</span>
                    {exp.bullets.map((b, i) => (
                      <div key={i} className="flex gap-2 items-start">
                        <textarea value={b} onChange={e => updateBullet(exp.id, i, e.target.value)} rows={2}
                          className="input-field resize-none flex-1" placeholder="Built X using Y, resulting in Z..." />
                        <div className="flex flex-col gap-1.5 shrink-0">
                          <ImproveButton text={b} context={`a resume bullet point for the role of ${exp.role || 'a job'}`} onImproved={t => updateBullet(exp.id, i, t)} />
                          <button onClick={() => removeBullet(exp.id, i)} className="text-xs text-red-400 hover:text-red-300">Remove</button>
                        </div>
                      </div>
                    ))}
                    <button onClick={() => addBullet(exp.id)} className="text-xs text-brand-400 hover:text-brand-300">+ Add bullet</button>
                  </div>
                </div>
              ))}
              <button onClick={addExperience} className="btn-ghost w-full text-sm">+ Add Experience</button>
            </div>
          )}

          {activeSection === 'projects' && (
            <div className="space-y-3">
              {data.projects.map(p => (
                <div key={p.id} className="card space-y-2.5">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-medium text-slate-400">Project entry</span>
                    <button onClick={() => removeProject(p.id)} className="text-xs text-red-400 hover:text-red-300">Remove</button>
                  </div>
                  <input value={p.name} onChange={e => updateProject(p.id, { name: e.target.value })} className="input-field" placeholder="Project name (e.g. TestiFlow)" />
                  <div className="grid grid-cols-2 gap-2">
                    <input value={p.techStack} onChange={e => updateProject(p.id, { techStack: e.target.value })} className="input-field" placeholder="Tech stack" />
                    <input value={p.link} onChange={e => updateProject(p.id, { link: e.target.value })} className="input-field" placeholder="Link (GitHub/live)" />
                  </div>

                  <div className="space-y-2">
                    <span className="text-xs text-slate-500">Bullet points</span>
                    {p.bullets.map((b, i) => (
                      <div key={i} className="flex gap-2 items-start">
                        <textarea value={b} onChange={e => updateProjectBullet(p.id, i, e.target.value)} rows={2}
                          className="input-field resize-none flex-1" placeholder="Implemented X feature using Y..." />
                        <div className="flex flex-col gap-1.5 shrink-0">
                          <ImproveButton text={b} context={`a resume bullet point for a project called ${p.name || 'a project'}`} onImproved={t => updateProjectBullet(p.id, i, t)} />
                          <button onClick={() => removeProjectBullet(p.id, i)} className="text-xs text-red-400 hover:text-red-300">Remove</button>
                        </div>
                      </div>
                    ))}
                    <button onClick={() => addProjectBullet(p.id)} className="text-xs text-brand-400 hover:text-brand-300">+ Add bullet</button>
                  </div>
                </div>
              ))}
              <button onClick={addProject} className="btn-ghost w-full text-sm">+ Add Project</button>
            </div>
          )}

          {activeSection === 'skills' && (
            <div className="space-y-3">
              <Field label="Languages">
                <input value={data.skills.languages} onChange={e => update({ skills: { ...data.skills, languages: e.target.value } })} className="input-field" placeholder="C, C++, Python, Java, JavaScript" />
              </Field>
              <Field label="Frameworks & Libraries">
                <input value={data.skills.frameworks} onChange={e => update({ skills: { ...data.skills, frameworks: e.target.value } })} className="input-field" placeholder="React, Next.js, Node.js, Flask" />
              </Field>
              <Field label="Tools">
                <input value={data.skills.tools} onChange={e => update({ skills: { ...data.skills, tools: e.target.value } })} className="input-field" placeholder="Git, Docker, Supabase, VS Code" />
              </Field>
              <Field label="Other">
                <input value={data.skills.other} onChange={e => update({ skills: { ...data.skills, other: e.target.value } })} className="input-field" placeholder="Competitive programming, Hackathons" />
              </Field>
            </div>
          )}
        </div>
      </div>

      {/* RIGHT — Live Preview */}
      <div className="flex-1 overflow-y-auto bg-surface-card p-8">
        <div ref={previewRef}>
          <ResumePreview data={data} />
        </div>
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-400 mb-1.5">{label}</label>
      {children}
    </div>
  )
}

import type { ResumeData } from '@/lib/resume-types'

export default function ResumePreview({ data }: { data: ResumeData }) {
  const hasSkills = data.skills.languages || data.skills.frameworks || data.skills.tools || data.skills.other

  return (
    <div className="bg-white text-gray-900 w-full max-w-[8.5in] mx-auto p-10 shadow-2xl" style={{ fontFamily: "'Georgia', serif", minHeight: '11in' }}>
      {/* Header */}
      <div className="text-center border-b-2 border-gray-800 pb-3 mb-4">
        <h1 className="text-2xl font-bold tracking-wide uppercase">{data.fullName || 'Your Name'}</h1>
        <div className="text-xs mt-1.5 text-gray-700 flex items-center justify-center gap-2 flex-wrap">
          {data.email && <span>{data.email}</span>}
          {data.phone && <><span>·</span><span>{data.phone}</span></>}
          {data.location && <><span>·</span><span>{data.location}</span></>}
        </div>
        <div className="text-xs mt-1 text-gray-700 flex items-center justify-center gap-2 flex-wrap">
          {data.linkedin && <span>{data.linkedin}</span>}
          {data.github && <><span>·</span><span>{data.github}</span></>}
          {data.portfolio && <><span>·</span><span>{data.portfolio}</span></>}
        </div>
      </div>

      {/* Summary */}
      {data.summary && (
        <Section title="Summary">
          <p className="text-xs leading-relaxed text-gray-800">{data.summary}</p>
        </Section>
      )}

      {/* Education */}
      {data.education.length > 0 && (
        <Section title="Education">
          {data.education.map(ed => (
            <div key={ed.id} className="mb-2">
              <div className="flex justify-between items-baseline">
                <span className="font-semibold text-sm">{ed.institution}</span>
                <span className="text-xs text-gray-600">{ed.startYear} – {ed.endYear}</span>
              </div>
              <div className="flex justify-between items-baseline">
                <span className="text-xs italic text-gray-700">{ed.degree}{ed.field ? `, ${ed.field}` : ''}</span>
                {ed.gpa && <span className="text-xs text-gray-600">GPA: {ed.gpa}</span>}
              </div>
            </div>
          ))}
        </Section>
      )}

      {/* Experience */}
      {data.experience.length > 0 && (
        <Section title="Experience">
          {data.experience.map(exp => (
            <div key={exp.id} className="mb-3">
              <div className="flex justify-between items-baseline">
                <span className="font-semibold text-sm">{exp.role}</span>
                <span className="text-xs text-gray-600">{exp.startDate} – {exp.current ? 'Present' : exp.endDate}</span>
              </div>
              <div className="text-xs italic text-gray-700 mb-1">{exp.company}</div>
              <ul className="text-xs text-gray-800 space-y-0.5 ml-4">
                {exp.bullets.filter(Boolean).map((b, i) => (
                  <li key={i} className="list-disc leading-relaxed">{b}</li>
                ))}
              </ul>
            </div>
          ))}
        </Section>
      )}

      {/* Projects */}
      {data.projects.length > 0 && (
        <Section title="Projects">
          {data.projects.map(p => (
            <div key={p.id} className="mb-3">
              <div className="flex justify-between items-baseline">
                <span className="font-semibold text-sm">
                  {p.name}
                  {p.techStack && <span className="font-normal italic text-gray-600 text-xs"> — {p.techStack}</span>}
                </span>
                {p.link && <span className="text-xs text-gray-600">{p.link}</span>}
              </div>
              <ul className="text-xs text-gray-800 space-y-0.5 ml-4 mt-0.5">
                {p.bullets.filter(Boolean).map((b, i) => (
                  <li key={i} className="list-disc leading-relaxed">{b}</li>
                ))}
              </ul>
            </div>
          ))}
        </Section>
      )}

      {/* Skills */}
      {hasSkills && (
        <Section title="Skills">
          <div className="text-xs text-gray-800 space-y-0.5">
            {data.skills.languages && <div><span className="font-semibold">Languages: </span>{data.skills.languages}</div>}
            {data.skills.frameworks && <div><span className="font-semibold">Frameworks/Libraries: </span>{data.skills.frameworks}</div>}
            {data.skills.tools && <div><span className="font-semibold">Tools: </span>{data.skills.tools}</div>}
            {data.skills.other && <div><span className="font-semibold">Other: </span>{data.skills.other}</div>}
          </div>
        </Section>
      )}
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-3">
      <h2 className="text-xs font-bold uppercase tracking-wider border-b border-gray-400 mb-1.5 pb-0.5">{title}</h2>
      {children}
    </div>
  )
}

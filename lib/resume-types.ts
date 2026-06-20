export interface ResumeEducation {
  id: string
  institution: string
  degree: string
  field: string
  startYear: string
  endYear: string
  gpa: string
}

export interface ResumeExperience {
  id: string
  company: string
  role: string
  startDate: string
  endDate: string
  current: boolean
  bullets: string[]
}

export interface ResumeProject {
  id: string
  name: string
  techStack: string
  link: string
  bullets: string[]
}

export interface ResumeData {
  fullName: string
  email: string
  phone: string
  location: string
  linkedin: string
  github: string
  portfolio: string
  summary: string
  education: ResumeEducation[]
  experience: ResumeExperience[]
  projects: ResumeProject[]
  skills: {
    languages: string
    frameworks: string
    tools: string
    other: string
  }
}

export const EMPTY_RESUME: ResumeData = {
  fullName: '',
  email: '',
  phone: '',
  location: '',
  linkedin: '',
  github: '',
  portfolio: '',
  summary: '',
  education: [],
  experience: [],
  projects: [],
  skills: { languages: '', frameworks: '', tools: '', other: '' },
}
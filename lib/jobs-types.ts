export type ListingType = 'internship' | 'placement'
export type ApplyMode = 'internal' | 'internal_questions' | 'external'
export type ApplicationStatus = 'applied' | 'shortlisted' | 'rejected' | 'selected'
export type RecruiterRequestStatus = 'pending' | 'approved' | 'rejected'

export interface ApplicationQuestion {
  question: string
}

export interface Listing {
  id: string
  title: string
  company: string
  company_logo: string | null
  type: ListingType
  location: string
  is_remote: boolean
  stipend_salary: string | null
  deadline: string | null
  description: string
  requirements: string | null
  skills: string[]
  apply_mode: ApplyMode
  application_questions: ApplicationQuestion[]
  external_url: string | null
  posted_by: string | null
  is_approved: boolean
  is_active: boolean
  view_count: number
  created_at: string
}

export interface QuestionAnswer {
  question: string
  answer: string
}

export interface Application {
  id: string
  listing_id: string
  student_id: string
  resume_snapshot: any
  cover_letter: string | null
  answers: QuestionAnswer[]
  status: ApplicationStatus
  applied_at: string
  updated_at: string
  // joined
  listing?: Listing
  student?: { id: string; full_name: string | null; college: string | null; branch: string | null }
}

export interface RecruiterRequest {
  id: string
  user_id: string
  company_name: string
  company_website: string | null
  designation: string | null
  reason: string | null
  status: RecruiterRequestStatus
  reviewed_by: string | null
  created_at: string
}

export type Role = 'student' | 'contributor' | 'recruiter' | 'admin'
export type ResourceType = 'video' | 'pdf' | 'article' | 'notes'
export type Difficulty = 'beginner' | 'intermediate' | 'advanced'
export type ContributorStatus = 'pending' | 'approved' | 'rejected'

export interface Profile {
  id: string
  full_name: string | null
  role: Role
  college: string | null
  branch: string | null
  year: number | null
  avatar_url: string | null
  created_at: string
}

export interface Material {
  id: string
  title: string
  description: string | null
  domain: string
  topic: string
  subtopic: string | null
  resource_type: ResourceType
  youtube_url: string | null
  file_path: string | null
  external_url: string | null
  difficulty: Difficulty
  duration_mins: number | null
  tags: string[] | null
  uploaded_by: string | null
  is_approved: boolean
  view_count: number
  created_at: string
}

export interface Bookmark {
  id: string
  student_id: string
  material_id: string
  created_at: string
}

export interface MaterialRating {
  id: string
  student_id: string
  material_id: string
  rating: number
}

export interface MaterialProgress {
  id: string
  student_id: string
  material_id: string
  completed: boolean
  created_at: string
}

export interface ContributorRequest {
  id: string
  user_id: string
  reason: string
  status: ContributorStatus
  reviewed_by: string | null
  created_at: string
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Database = any
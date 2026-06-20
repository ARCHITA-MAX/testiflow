export type InterviewType = 'hr' | 'technical'
export type SessionStatus = 'in_progress' | 'completed' | 'abandoned'

export interface InterviewQuestion {
  question: string
}

export interface InterviewAnswer {
  question: string
  answer: string
}

export interface PerQuestionFeedback {
  question: string
  answer: string
  feedback: string
  score: number // 1-10
}

export interface InterviewReport {
  overall_score: number // 1-10
  summary: string
  strengths: string[]
  improvements: string[]
  per_question_feedback: PerQuestionFeedback[]
}

export interface InterviewSession {
  id: string
  user_id: string
  interview_type: InterviewType
  role_target: string | null
  domain: string | null
  questions: InterviewQuestion[]
  answers: InterviewAnswer[]
  status: SessionStatus
  report: InterviewReport | null
  created_at: string
  completed_at: string | null
}

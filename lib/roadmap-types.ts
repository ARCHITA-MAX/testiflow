export interface RoadmapTopic {
  id: string
  title: string
  description: string
  resources?: string
  done: boolean
}

export interface RoadmapWeek {
  week: number
  title: string
  topics: RoadmapTopic[]
}

export interface Roadmap {
  id: string
  user_id: string
  title: string
  prompt: string
  domain: string | null
  goal: string | null
  level: string | null
  timeline: string | null
  content: RoadmapWeek[]
  created_at: string
  updated_at: string
}

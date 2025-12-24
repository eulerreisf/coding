import { CallStatus, UserRole } from '@/lib/constants'

export interface Profile {
  id: string
  full_name: string
  role: UserRole
  created_at: string
  updated_at: string
}

export interface Script {
  id: string
  user_id: string
  title: string
  description: string | null
  criteria: Criterion[]
  created_at: string
  updated_at: string
}

export interface Criterion {
  id: string
  text: string
  weight: number
}

export interface Call {
  id: string
  user_id: string
  script_id: string | null
  title: string
  audio_path: string
  audio_duration: number | null
  transcription: string | null
  analysis_json: AnalysisResult | null
  score: number | null
  status: CallStatus
  error_message: string | null
  created_at: string
  updated_at: string
  scripts?: Script | null
}

export interface AnalysisResult {
  criteriaResults: CriterionResult[]
  score: number
  summary: {
    strengths: string[]
    improvements: string[]
  }
  overallFeedback: string
}

export interface CriterionResult {
  criterion: string
  met: boolean
  explanation: string
  weight: number
}

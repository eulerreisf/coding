export const CALL_STATUS = {
  UPLOADING: 'uploading',
  TRANSCRIBING: 'transcribing',
  ANALYZING: 'analyzing',
  COMPLETED: 'completed',
  ERROR: 'error',
} as const

export type CallStatus = typeof CALL_STATUS[keyof typeof CALL_STATUS]

export const USER_ROLES = {
  ADMIN: 'admin',
  USER: 'user',
} as const

export type UserRole = typeof USER_ROLES[keyof typeof USER_ROLES]

export const SCORE_THRESHOLDS = {
  EXCELLENT: 90,
  GOOD: 75,
  FAIR: 60,
  POOR: 0,
} as const

export const MAX_FILE_SIZE = 50 * 1024 * 1024 // 50MB
export const ALLOWED_AUDIO_TYPES = [
  'audio/mpeg',
  'audio/wav',
  'audio/mp3',
  'audio/m4a',
  'audio/mp4',
]

export const STATUS_COLORS = {
  uploading: 'bg-blue-500',
  transcribing: 'bg-yellow-500',
  analyzing: 'bg-orange-500',
  completed: 'bg-green-500',
  error: 'bg-red-500',
} as const

export const STATUS_LABELS = {
  uploading: 'Enviando',
  transcribing: 'Transcrevendo',
  analyzing: 'Analisando',
  completed: 'Concluído',
  error: 'Erro',
} as const

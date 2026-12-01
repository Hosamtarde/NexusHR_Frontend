export type Tone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'info'

export interface Label {
  label: string
  tone: Tone
}

const dots: Record<Tone, string> = {
  neutral: 'bg-ink-400',
  brand: 'bg-brand-500',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
  info: 'bg-info',
}

export const toneDot = (tone: Tone) => dots[tone]

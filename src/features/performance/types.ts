export const planStatuses = ['draft', 'active', 'closed'] as const
export const reviewStatuses = ['pending', 'submitted'] as const

export type PlanStatus = (typeof planStatuses)[number]
export type ReviewStatus = (typeof reviewStatuses)[number]

export const planNameMax = 150
export const categoryNameMax = 100
export const categoryDescriptionMax = 255
export const criteriaTextMax = 255
export const scoreNoteMax = 255
export const weightMin = 0.01
export const weightMax = 100
export const totalWeight = 100
export const maxScoreMin = 1
export const maxScoreMax = 10
export const defaultMaxScore = 5

export interface Category {
  category_id: number
  category_name: string
  description: string | null
  is_active: boolean
  created_at: string
}

export interface PlanCriterion {
  criteria_id: number
  plan_id: number
  category_id: number
  criteria_text: string
  weight: number
  max_score: number
  display_order: number
}

export interface Plan {
  plan_id: number
  plan_name: string
  description: string | null
  department_id: number | null
  created_by: number
  period_start: string
  period_end: string
  submission_start: string
  submission_end: string
  plan_status: PlanStatus
  criteria: PlanCriterion[]
  created_at: string
}

export type ReviewPlan = Pick<
  Plan,
  'plan_id' | 'plan_name' | 'submission_start' | 'submission_end' | 'plan_status' | 'criteria'
>

export interface ReviewScore {
  criteria_id: number
  score: number
  note: string | null
}

export interface Review {
  review_id: number
  plan_id: number
  reviewed_user_id: number
  reviewed_by: number | null
  review_status: ReviewStatus
  total_score: number | null
  final_percentage: number | null
  reviewer_comment: string | null
  submitted_at: string | null
  scores: ReviewScore[]
  plan: ReviewPlan
  created_at: string
}

export interface CategoryBody {
  category_name: string
  description?: string
  is_active?: boolean
}

export interface CriterionBody {
  category_id: number
  criteria_text: string
  weight: number
  max_score: number
  display_order: number
}

export interface PlanBody {
  plan_name: string
  description?: string
  department_id?: number
  period_start: string
  period_end: string
  submission_start: string
  submission_end: string
  criteria: CriterionBody[]
}

export interface ScoreBody {
  criteria_id: number
  score: number
  note?: string
}

export interface SubmitReviewBody {
  scores: ScoreBody[]
  reviewer_comment?: string
}

export interface CategoryForm {
  name: string
  description: string
  active: boolean
}

export type CategoryFormErrors = Partial<Record<'name' | 'description', string>>

export interface CriterionRow {
  category: string
  text: string
  weight: string
  max: string
}

export interface PlanForm {
  name: string
  description: string
  department: string
  periodStart: string
  periodEnd: string
  submissionStart: string
  submissionEnd: string
  criteria: CriterionRow[]
}

export type PlanFormErrors = Partial<Record<'name' | 'periodEnd' | 'submissionEnd' | 'criteria', string>>

export interface ReviewForm {
  scores: Record<number, number>
  notes: Record<number, string>
  comment: string
}

import type { User } from '@/types/users'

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
  category: Category
  criteria_text: string
  weight: number
  max_score: number
  display_order: number
}

export interface PlanSummary {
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
  created_at: string
}

export interface Plan extends PlanSummary {
  criteria: PlanCriterion[]
}

export interface ReviewScore {
  criteria_id: number
  criterion: PlanCriterion
  score: number
  note: string | null
}

export interface ReviewSummary {
  review_id: number
  plan_id: number
  reviewed_user_id: number
  reviewedUser?: User
  reviewed_by: number | null
  reviewer?: User | null
  review_status: ReviewStatus
  total_score: number | null
  final_percentage: number | null
  reviewer_comment: string | null
  submitted_at: string | null
  plan: PlanSummary
  created_at: string
}

export interface Review extends ReviewSummary {
  scores: ReviewScore[]
}

export type CriterionRecord = Omit<PlanCriterion, 'weight'> & { weight: string | number }

export type PlanRecord = Omit<Plan, 'criteria'> & { criteria: CriterionRecord[] }

export type ScoreRecord = Omit<ReviewScore, 'criterion'> & { criterion: CriterionRecord }

export type ReviewSummaryRecord = Omit<ReviewSummary, 'total_score' | 'final_percentage'> & {
  total_score: string | null
  final_percentage: string | null
}

export type ReviewRecord = ReviewSummaryRecord & { scores: ScoreRecord[] }

export interface CategoryBody {
  category_name: string
  description?: string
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

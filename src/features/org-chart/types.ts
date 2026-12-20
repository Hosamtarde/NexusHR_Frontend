import type { Role } from '@/types/auth'
import type { PageParams, Paginated } from '@/types/common'

export interface OrgPerson {
  user_id: number
  name: string
  role: Role
  position: string | null
  department_name: string | null
}

export interface OrgNode extends OrgPerson {
  directReports: number
  children: OrgNode[]
}

export interface OrgCircle {
  self: OrgPerson
  manager: OrgPerson | null
  peers: OrgPerson[]
  directReports: OrgPerson[]
  chain: OrgPerson[]
}

export interface OrgListRow {
  user_id: number
  name: string
  role: Role
  position: string | null
  department_name: string | null
  reports_to: number | null
  manager_name: string | null
  direct_reports: number
}

export type OrgList = Paginated<OrgListRow>

export interface OrgListQuery extends PageParams {
  q?: string
  departmentId?: number
  managerId?: number
}

export interface ChangeManagerBody {
  managerId: number | null
}

export const orgViews = ['chart', 'list', 'me'] as const

export type OrgView = (typeof orgViews)[number]

export const orgDepth = 2

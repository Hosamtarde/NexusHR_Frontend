import type { Role } from '@/types/auth'
import type { PageParams, Paginated } from '@/types/common'

export type EmploymentType = 'full_time' | 'part_time' | 'contract'

export interface EmployeeUser {
  user_id: number
  first_name: string
  last_name: string
  email: string
  role: Role
  phone_number: string | null
  profile_image: string | null
  status: boolean
  created_at: string
}

export interface Employee {
  user_id: number
  department_id: number | null
  reports_to: number | null
  position: string
  hire_date: string
  employment_type: EmploymentType
  basic_salary: number
  user: EmployeeUser
}

export interface EmployeeRecord extends Omit<Employee, 'basic_salary'> {
  basic_salary: string
}

export type CreatedEmployee = Omit<Employee, 'user'>

export type EmployeesList = Paginated<Employee>

export type EmployeesQuery = PageParams

export interface Department {
  department_id: number
  department_name: string
  manager_id: number | null
}

export interface CreateEmployeeBody {
  first_name: string
  last_name: string
  email: string
  password: string
  phone_number?: string
  department_id?: number
  position: string
  hire_date: string
  basic_salary: number
  employment_type: EmploymentType
}

export type UpdateEmployeeBody = Partial<Omit<CreateEmployeeBody, 'email' | 'password'>>

export interface ResetPasswordBody {
  new_password: string
}

export interface EmployeeForm {
  first: string
  last: string
  email: string
  phone: string
  password: string
  department: string
  position: string
  hire: string
  type: EmploymentType
  salary: string
}

export type EmployeeFormErrors = Partial<Record<keyof EmployeeForm, string>>

export const importColumns = [
  'first_name',
  'last_name',
  'email',
  'phone_number',
  'department',
  'position',
  'hire_date',
  'basic_salary',
  'employment_type',
] as const

export type ImportColumn = (typeof importColumns)[number]

export interface ImportRow {
  line: number
  values: Record<ImportColumn, string>
  errors: string[]
}

export type ImportOutcome = { email: string; password: string } | { error: string }
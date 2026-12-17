import type { Role } from '@/types/auth'

export interface Department {
  department_id: number
  department_name: string
  manager_id: number | null
}

export interface DepartmentBody {
  department_name: string
  manager_id?: number | null
}

export interface DepartmentMember {
  user_id: number
  department_id: number | null
  position: string
  user: {
    user_id: number
    first_name: string
    last_name: string
    email: string
    role: Role
    profile_image: string | null
    status: boolean
  }
}

export interface DepartmentForm {
  name: string
  manager: string
}

export type DepartmentFormErrors = Partial<Record<keyof DepartmentForm, string>>
import { defineFeature } from '@/app/feature'
import { dictionary } from './i18n'
import DepartmentDetailPage from './pages/DepartmentDetailPage'
import DepartmentsPage from './pages/DepartmentsPage'

const everyone = ['hr_admin', 'manager', 'employee'] as const

export default defineFeature({
  id: 'departments',
  routes: [
    { path: '/employees/departments', Component: DepartmentsPage },
    { path: '/employees/departments/:id', Component: DepartmentDetailPage },
  ],
  access: [
    ['/employees/departments', everyone],
    ['/employees/departments/:id', everyone],
  ],
  dictionary,
})
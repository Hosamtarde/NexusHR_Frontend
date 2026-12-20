import { Users } from 'lucide-react'
import { defineFeature, type NavTab } from '@/app/feature'
import { dictionary } from './i18n'
import EmployeeDetailPage from './pages/EmployeeDetailPage'
import EmployeeFormPage from './pages/EmployeeFormPage'
import EmployeeImportPage from './pages/EmployeeImportPage'
import EmployeesPage from './pages/EmployeesPage'

const hr = ['hr_admin'] as const

const tabs: NavTab[] = [
  { label: 'tab.list', to: '/employees' },
  { label: 'tab.departments', to: '/employees/departments' },
  { label: 'tab.orgChart', to: '/org-chart' },
]

export default defineFeature({
  id: 'employees',
  routes: [
    { path: '/employees', Component: EmployeesPage },
    { path: '/employees/new', Component: EmployeeFormPage },
    { path: '/employees/import', Component: EmployeeImportPage },
    { path: '/employees/:id', Component: EmployeeDetailPage },
    { path: '/employees/:id/edit', Component: EmployeeFormPage },
  ],
  access: [
    ['/employees', hr],
    ['/employees/new', hr],
    ['/employees/import', hr],
    ['/employees/:id', hr],
    ['/employees/:id/edit', hr],
  ],
  nav: [
    {
      id: 'employees',
      label: 'nav.employees',
      to: '/employees',
      icon: Users,
      group: 'general',
      paths: ['/employees', '/org-chart'],
      tabs,
      roles: hr,
    },
  ],
  dictionary,
})

import { CalendarCheck2 } from 'lucide-react'
import { defineFeature } from '@/app/feature'
import { dictionary } from './i18n'
import AttendancePage from './pages/AttendancePage'
import EmployeeAttendancePage from './pages/EmployeeAttendancePage'

const staff = ['hr_admin', 'manager'] as const
const employee = ['employee'] as const
const everyone = ['hr_admin', 'manager', 'employee'] as const

export default defineFeature({
  id: 'attendance',
  routes: [
    { path: '/attendance', Component: AttendancePage },
    { path: '/attendance/employee/:id', Component: EmployeeAttendancePage },
  ],
  access: [
    ['/attendance', everyone],
    ['/attendance/employee/:id', staff],
  ],
  nav: [
    {
      id: 'attendance',
      label: 'nav.attendance',
      to: '/attendance',
      icon: CalendarCheck2,
      group: 'work',
      paths: ['/attendance'],
      roles: staff,
    },
    {
      id: 'my-attendance',
      label: 'nav.myAttendance',
      to: '/attendance',
      icon: CalendarCheck2,
      group: 'work',
      paths: ['/attendance'],
      roles: employee,
    },
  ],
  dictionary,
})

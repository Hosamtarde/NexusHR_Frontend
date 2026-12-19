import { ScrollText, ShieldCheck } from 'lucide-react'
import { defineFeature } from '@/app/feature'
import { dictionary } from './i18n'
import ActivityLogPage from './pages/ActivityLogPage'
import UsersPage from './pages/UsersPage'

const hr = ['hr_admin'] as const

export default defineFeature({
  id: 'admin',
  routes: [
    { path: '/admin/users', Component: UsersPage },
    { path: '/admin/activity-logs', Component: ActivityLogPage },
  ],
  access: [
    ['/admin/users', hr],
    ['/admin/activity-logs', hr],
  ],
  nav: [
    {
      id: 'users',
      label: 'tab.users',
      to: '/admin/users',
      icon: ShieldCheck,
      group: 'admin',
      paths: ['/admin/users'],
      parent: 'group.admin',
      roles: hr,
    },
    {
      id: 'activity',
      label: 'tab.activityLog',
      to: '/admin/activity-logs',
      icon: ScrollText,
      group: 'admin',
      paths: ['/admin/activity-logs'],
      parent: 'group.admin',
      roles: hr,
    },
  ],
  dictionary,
})

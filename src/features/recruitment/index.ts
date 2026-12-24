import { UserCog } from 'lucide-react'
import { defineFeature } from '@/app/feature'
import { dictionary } from './i18n'
import { ApplicationDetailPage } from './pages/ApplicationDetailPage'
import { ApplicationsListPage } from './pages/ApplicationsListPage'
import { CareersPage } from './pages/CareersPage'
import { InterviewsPage } from './pages/InterviewsPage'
import { ScheduleInterviewPage } from './pages/ScheduleInterviewPage'

const hr = ['hr_admin'] as const

export default defineFeature({
  id: 'recruitment',
  publicRoutes: [{ path: '/careers', Component: CareersPage }],
  routes: [
    { path: '/recruitment', Component: ApplicationsListPage },
    { path: '/recruitment/interviews', Component: InterviewsPage },
    { path: '/recruitment/:id', Component: ApplicationDetailPage },
    { path: '/recruitment/:id/schedule', Component: ScheduleInterviewPage },
  ],
  access: [
    ['/recruitment', hr],
    ['/recruitment/interviews', hr],
    ['/recruitment/:id', hr],
    ['/recruitment/:id/schedule', hr],
  ],
  nav: [
    {
      id: 'recruitment',
      label: 'nav.recruitment',
      to: '/recruitment',
      icon: UserCog,
      group: 'work',
      paths: ['/recruitment'],
      roles: hr,
      tabs: [
        { label: 'tab.applications', to: '/recruitment' },
        { label: 'tab.interviews', to: '/recruitment/interviews' },
      ],
    },
  ],
  dictionary,
})

import { Network, UsersRound } from 'lucide-react'
import { defineFeature, type NavTab } from '@/app/feature'
import { dictionary } from './i18n'
import OrgChartPage from './pages/OrgChartPage'
import TeamPage from './pages/TeamPage'

const everyone = ['hr_admin', 'manager', 'employee'] as const
const manager = ['manager'] as const
const employee = ['employee'] as const

const managerTabs: NavTab[] = [
  { label: 'tab.team', to: '/team' },
  { label: 'tab.departments', to: '/employees/departments' },
  { label: 'tab.orgChart', to: '/org-chart' },
]

const employeeTabs: NavTab[] = [
  { label: 'tab.orgChart', to: '/org-chart' },
  { label: 'tab.departments', to: '/employees/departments' },
]

export default defineFeature({
  id: 'org-chart',
  routes: [
    { path: '/org-chart', Component: OrgChartPage },
    { path: '/org-chart/me', Component: OrgChartPage },
    { path: '/org-chart/:userId', Component: OrgChartPage },
    { path: '/team', Component: TeamPage },
  ],
  access: [
    ['/org-chart', everyone],
    ['/org-chart/me', everyone],
    ['/org-chart/:userId', everyone],
    ['/team', manager],
  ],
  nav: [
    {
      id: 'team',
      label: 'nav.myTeam',
      to: '/team',
      icon: UsersRound,
      group: 'general',
      paths: ['/team', '/org-chart', '/employees'],
      tabs: managerTabs,
      roles: manager,
    },
    {
      id: 'org',
      label: 'nav.organization',
      to: '/org-chart',
      icon: Network,
      group: 'general',
      paths: ['/org-chart', '/employees/departments'],
      tabs: employeeTabs,
      roles: employee,
    },
  ],
  dictionary,
})

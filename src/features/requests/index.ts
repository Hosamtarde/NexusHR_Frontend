import { FilePlus2, FileText } from 'lucide-react'
import { useAuth } from '@/app/auth/context'
import { defineFeature, type NavTab } from '@/app/feature'
import { useRequests } from './hooks'
import { dictionary } from './i18n'
import { AllRequestsPage, ApprovalsPage, MyRequestsPage } from './pages/RequestsListPage'
import { NewRequestPage } from './pages/NewRequestPage'
import { RequestDetailPage } from './pages/RequestDetailPage'

const staff = ['hr_admin', 'manager'] as const
const everyone = ['hr_admin', 'manager', 'employee'] as const

const tabs: NavTab[] = [
  { label: 'tab.pending', to: '/requests/approvals', roles: staff },
  { label: 'tab.myRequests', to: '/requests' },
  { label: 'tab.allRequests', to: '/requests/all', roles: ['hr_admin'] },
  { label: 'tab.teamRequests', to: '/requests/all', roles: ['manager'] },
  { label: 'tab.leaveBalances', to: '/leave-balances', roles: ['hr_admin'] },
  { label: 'tab.myBalance', to: '/leave-balances/me' },
  { label: 'tab.leaveTypes', to: '/leave-balances/types', roles: ['hr_admin'] },
]

function useApprovalsBadge() {
  const { user, role } = useAuth()
  const query = useRequests()
  const me = user?.user_id ?? -1
  return (query.data ?? []).filter((row) => row.request_status === 'pending' && !(role === 'manager' && row.user_id === me)).length
}

export default defineFeature({
  id: 'requests',
  routes: [
    { path: '/requests', Component: MyRequestsPage },
    { path: '/requests/new', Component: NewRequestPage },
    { path: '/requests/approvals', Component: ApprovalsPage },
    { path: '/requests/all', Component: AllRequestsPage },
    { path: '/requests/:id', Component: RequestDetailPage },
  ],
  access: [
    ['/requests', everyone],
    ['/requests/new', everyone],
    ['/requests/approvals', staff],
    ['/requests/all', staff],
    ['/requests/:id', everyone],
  ],
  nav: [
    {
      id: 'requests',
      label: 'nav.requests',
      to: '/requests/approvals',
      icon: FileText,
      group: 'work',
      paths: ['/requests', '/leave-balances'],
      tabs,
      roles: staff,
      useBadge: useApprovalsBadge,
    },
    {
      id: 'my-requests',
      label: 'nav.myRequests',
      to: '/requests',
      icon: FileText,
      group: 'work',
      paths: ['/requests', '/leave-balances'],
      tabs,
      roles: ['employee'],
    },
  ],
  commands: [{ id: 'new-request', label: 'palette.actionNewRequest', to: '/requests/new', icon: FilePlus2, roles: everyone }],
  dictionary,
})

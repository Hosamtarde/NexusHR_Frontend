import { defineFeature } from '@/app/feature'
import { dictionary } from './i18n'
import LeaveBalancesPage from './pages/LeaveBalancesPage'
import LeaveTypesPage from './pages/LeaveTypesPage'
import MyBalancePage from './pages/MyBalancePage'

const hr = ['hr_admin'] as const
const everyone = ['hr_admin', 'manager', 'employee'] as const

export default defineFeature({
  id: 'leave',
  routes: [
    { path: '/leave-balances', Component: LeaveBalancesPage },
    { path: '/leave-balances/me', Component: MyBalancePage },
    { path: '/leave-balances/types', Component: LeaveTypesPage },
  ],
  access: [
    ['/leave-balances', hr],
    ['/leave-balances/me', everyone],
    ['/leave-balances/types', hr],
  ],
  dictionary,
})

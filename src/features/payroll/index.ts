import { Banknote } from 'lucide-react'
import { defineFeature } from '@/app/feature'
import { dictionary } from './i18n'
import { AllPayslipsPage } from './pages/AllPayslipsPage'
import { MyPayslipsPage } from './pages/MyPayslipsPage'
import { PayrollRunDetailPage } from './pages/PayrollRunDetailPage'
import { PayrollRunPage } from './pages/PayrollRunPage'
import { PayrollRunsPage } from './pages/PayrollRunsPage'
import { PayslipPage } from './pages/PayslipPage'

const hr = ['hr_admin'] as const
const everyone = ['hr_admin', 'manager', 'employee'] as const
const staff = ['manager', 'employee'] as const

export default defineFeature({
  id: 'payroll',
  routes: [
    { path: '/payroll', Component: PayrollRunsPage },
    { path: '/payroll/run', Component: PayrollRunPage },
    { path: '/payroll/runs/:month', Component: PayrollRunDetailPage },
    { path: '/payroll/payslips', Component: AllPayslipsPage },
    { path: '/payroll/payslips/:id', Component: PayslipPage },
    { path: '/payroll/me', Component: MyPayslipsPage },
  ],
  access: [
    ['/payroll', hr],
    ['/payroll/run', hr],
    ['/payroll/runs/:month', hr],
    ['/payroll/payslips', hr],
    ['/payroll/payslips/:id', everyone],
    ['/payroll/me', everyone],
  ],
  nav: [
    {
      id: 'payroll',
      label: 'nav.payroll',
      to: '/payroll',
      icon: Banknote,
      group: 'work',
      paths: ['/payroll'],
      roles: hr,
      tabs: [
        { label: 'tab.payrollRuns', to: '/payroll' },
        { label: 'tab.payslips', to: '/payroll/payslips' },
      ],
    },
    {
      id: 'my-payslips',
      label: 'nav.myPayslips',
      to: '/payroll/me',
      icon: Banknote,
      group: 'work',
      paths: ['/payroll'],
      roles: staff,
    },
  ],
  dictionary,
})

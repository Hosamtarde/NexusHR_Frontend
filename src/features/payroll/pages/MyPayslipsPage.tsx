import { Banknote } from 'lucide-react'
import { PageHeader } from '@/components/layout'
import { ListPanel, StatCard, useList } from '@/components/shared'
import { EmptyState, type Column } from '@/components/ui'
import { useI18n } from '@/i18n'
import { formatMoney, formatMonth } from '@/lib/format'
import { useMyPayslips } from '../hooks'
import { dictionary } from '../i18n'
import type { Payslip } from '../types'
import { netThisYear } from '../utils'

function Money({ value, strong }: { value: number; strong?: boolean }) {
  return <span className={strong ? 'tabular font-semibold text-ink-900' : 'tabular text-ink-600'}>{formatMoney(value)}</span>
}

export function MyPayslipsPage() {
  const { t } = useI18n(dictionary)
  const query = useMyPayslips()
  const rows = query.data?.data

  const list = useList<Payslip>({
    query: { data: rows, isPending: query.isPending, isError: query.isError, refetch: query.refetch },
    sorters: {
      month: (a, b) => a.salary_month.localeCompare(b.salary_month),
      net: (a, b) => a.net_salary - b.net_salary,
    },
    initialSort: { key: 'month', dir: 'desc' },
  })

  const payslips = rows ?? []
  const latest = [...payslips].sort((a, b) => b.salary_month.localeCompare(a.salary_month))[0]

  const columns: Column<Payslip>[] = [
    {
      key: 'month',
      header: t('pr.col.month'),
      mobile: 'primary',
      sortable: true,
      cell: (row) => <span className="font-medium text-ink-900">{formatMonth(row.salary_month)}</span>,
    },
    { key: 'basic', header: t('pr.col.basic'), mobile: 'hidden', cell: (row) => <Money value={row.basic_salary} /> },
    { key: 'bonuses', header: t('pr.col.bonuses'), mobile: 'hidden', cell: (row) => <Money value={row.bonuses} /> },
    { key: 'deductions', header: t('pr.col.deductions'), mobile: 'hidden', cell: (row) => <Money value={row.deductions} /> },
    {
      key: 'net',
      header: t('pr.col.net'),
      mobile: 'aside',
      sortable: true,
      cell: (row) => <Money value={row.net_salary} strong />,
    },
  ]

  return (
    <div>
      <PageHeader title={t('pr.me.title')} description={t('pr.me.desc')} />
      {latest && (
        <div className="mb-6 grid gap-3 sm:grid-cols-2">
          <StatCard
            label={t('pr.me.latest')}
            value={Math.round(latest.net_salary)}
            suffix="₪"
            hint={formatMonth(latest.salary_month)}
            to={`/payroll/payslips/${latest.payroll_id}`}
          />
          <StatCard label={t('pr.me.ytd')} value={Math.round(netThisYear(payslips))} suffix="₪" />
        </div>
      )}
      <ListPanel
        list={list}
        columns={columns}
        hideSearch
        rowKey={(row) => row.payroll_id}
        rowHref={(row) => `/payroll/payslips/${row.payroll_id}`}
        rowLabel={(row) => formatMonth(row.salary_month)}
        caption={t('pr.me.caption')}
        noun="payslip"
        empty={<EmptyState icon={Banknote} title={t('pr.me.empty')} />}
      />
    </div>
  )
}

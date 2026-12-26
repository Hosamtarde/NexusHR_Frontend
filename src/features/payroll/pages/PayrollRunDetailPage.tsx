import { useMemo } from 'react'
import { useParams } from 'react-router'
import { Banknote, FileX2 } from 'lucide-react'
import { PageHeader } from '@/components/layout'
import { ListPanel, PersonCell, useList } from '@/components/shared'
import { ButtonLink, EmptyState, type Column } from '@/components/ui'
import { useI18n } from '@/i18n'
import { formatMoney, formatMonth } from '@/lib/format'
import { usePayslips } from '../hooks'
import { dictionary } from '../i18n'
import { usePayrollPeople } from '../people'
import type { Payslip } from '../types'
import { isMonthKey, monthDate, payslipsInMonth, round } from '../utils'

function Money({ value, strong }: { value: number; strong?: boolean }) {
  return <span className={strong ? 'tabular font-semibold text-ink-900' : 'tabular text-ink-600'}>{formatMoney(value)}</span>
}

export function PayrollRunDetailPage() {
  const { t } = useI18n(dictionary)
  const { month } = useParams()
  const key = month ?? ''
  const query = usePayslips()
  const people = usePayrollPeople()

  const rows = useMemo(() => (query.data ? payslipsInMonth(query.data.data, key) : undefined), [query.data, key])

  const list = useList<Payslip>({
    query: { data: rows, isPending: query.isPending, isError: query.isError, refetch: query.refetch },
    search: (row) => people.nameOf(row.user_id, row.user),
    sorters: {
      name: (a, b) => people.nameOf(a.user_id, a.user).localeCompare(people.nameOf(b.user_id, b.user)),
      net: (a, b) => a.net_salary - b.net_salary,
    },
    initialSort: { key: 'name', dir: 'asc' },
  })

  const back = (
    <ButtonLink to="/payroll" variant="secondary">
      {t('pr.detail.back')}
    </ButtonLink>
  )

  if (!isMonthKey(key) || (rows && rows.length === 0)) {
    return <EmptyState icon={FileX2} title={t('k.notFound')} action={back} />
  }

  const net = round((rows ?? []).reduce((sum, row) => sum + row.net_salary, 0))

  const columns: Column<Payslip>[] = [
    {
      key: 'name',
      header: t('pr.col.employee'),
      mobile: 'primary',
      sortable: true,
      cell: (row) =>
        people.isPending ? (
          '—'
        ) : (
          <PersonCell
            userId={row.user_id}
            name={people.nameOf(row.user_id, row.user) || `#${row.user_id}`}
            subtitle={people.positionOf(row.user_id) ?? undefined}
            size="sm"
          />
        ),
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
      <PageHeader
        title={t('pr.detail.title', { month: formatMonth(monthDate(key)) })}
        description={rows ? `${t('pr.stat.paid')}: ${rows.length} · ${t('pr.col.net')}: ${formatMoney(net)}` : undefined}
        actions={back}
      />
      <ListPanel
        list={list}
        columns={columns}
        rowKey={(row) => row.payroll_id}
        rowHref={(row) => `/payroll/payslips/${row.payroll_id}`}
        rowLabel={(row) => people.nameOf(row.user_id, row.user) || `#${row.user_id}`}
        caption={t('pr.detail.caption')}
        searchPlaceholder={t('pr.detail.search')}
        noun="payslip"
        empty={<EmptyState icon={Banknote} title={t('pr.detail.empty')} />}
      />
    </div>
  )
}

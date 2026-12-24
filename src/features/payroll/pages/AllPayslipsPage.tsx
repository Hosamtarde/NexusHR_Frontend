import { Banknote, Plus } from 'lucide-react'
import { PageHeader } from '@/components/layout'
import { ListPanel, PersonCell, useList, type FilterDef } from '@/components/shared'
import { ButtonLink, EmptyState, type Column } from '@/components/ui'
import { useI18n } from '@/i18n'
import { formatMoney, formatMonth } from '@/lib/format'
import { usePayslips } from '../hooks'
import { dictionary } from '../i18n'
import { usePayrollPeople } from '../people'
import type { Payslip } from '../types'
import { monthDate, monthKey } from '../utils'

function Money({ value, strong }: { value: number; strong?: boolean }) {
  return <span className={strong ? 'tabular font-semibold text-ink-900' : 'tabular text-ink-600'}>{formatMoney(value)}</span>
}

export function AllPayslipsPage() {
  const { t } = useI18n(dictionary)
  const query = usePayslips()
  const people = usePayrollPeople()
  const rows = query.data?.data

  const months = [...new Set((rows ?? []).map((row) => monthKey(row.salary_month)))].sort((a, b) => b.localeCompare(a))
  const departments = [
    ...new Set(people.rows.map((row) => row.department_name).filter((name): name is string => Boolean(name))),
  ].sort((a, b) => a.localeCompare(b))

  const nameOf = (userId: number) => people.nameOf(userId) || `#${userId}`

  const filters: FilterDef<Payslip>[] = [
    {
      key: 'month',
      label: t('pr.col.month'),
      allLabel: t('pr.f.allMonths'),
      options: months.map((key) => ({ value: key, label: formatMonth(monthDate(key)) })),
      test: (row, value) => monthKey(row.salary_month) === value,
    },
    {
      key: 'department',
      label: t('k.department'),
      allLabel: t('k.allDepartments'),
      options: departments.map((name) => ({ value: name, label: name })),
      test: (row, value) => people.departmentOf(row.user_id) === value,
    },
  ]

  const list = useList<Payslip>({
    query: { data: rows, isPending: query.isPending, isError: query.isError, refetch: query.refetch },
    search: (row) => people.nameOf(row.user_id),
    filters,
    sorters: {
      name: (a, b) => people.nameOf(a.user_id).localeCompare(people.nameOf(b.user_id)),
      month: (a, b) => a.salary_month.localeCompare(b.salary_month),
      net: (a, b) => a.net_salary - b.net_salary,
    },
    initialSort: { key: 'month', dir: 'desc' },
  })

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
            name={nameOf(row.user_id)}
            subtitle={people.positionOf(row.user_id) ?? undefined}
            size="sm"
          />
        ),
    },
    {
      key: 'month',
      header: t('pr.col.month'),
      mobile: 'meta',
      sortable: true,
      cell: (row) => <span className="text-ink-600">{formatMonth(row.salary_month)}</span>,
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
        title={t('pr.all.title')}
        description={t('pr.all.desc')}
        actions={
          <ButtonLink to="/payroll/run" icon={Plus}>
            {t('pr.runs.run')}
          </ButtonLink>
        }
      />
      <ListPanel
        list={list}
        columns={columns}
        rowKey={(row) => row.payroll_id}
        rowHref={(row) => `/payroll/payslips/${row.payroll_id}`}
        rowLabel={(row) => nameOf(row.user_id)}
        caption={t('pr.all.caption')}
        searchPlaceholder={t('pr.detail.search')}
        noun="payslip"
        empty={<EmptyState icon={Banknote} title={t('pr.detail.empty')} />}
      />
    </div>
  )
}

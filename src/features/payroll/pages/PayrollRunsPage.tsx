import { useMemo } from 'react'
import { Banknote, Plus } from 'lucide-react'
import { PageHeader } from '@/components/layout'
import { ListPanel, StatCard, useList } from '@/components/shared'
import { ButtonLink, EmptyState, type Column } from '@/components/ui'
import { useI18n } from '@/i18n'
import { formatMoney, formatMonth } from '@/lib/format'
import { usePayslips } from '../hooks'
import { dictionary } from '../i18n'
import type { RunSummary } from '../types'
import { monthKey, runSummaries } from '../utils'

function Money({ value, strong }: { value: number; strong?: boolean }) {
  return <span className={strong ? 'tabular font-semibold text-ink-900' : 'tabular text-ink-600'}>{formatMoney(value)}</span>
}

export function PayrollRunsPage() {
  const { t } = useI18n(dictionary)
  const query = usePayslips()
  const rows = query.data?.data

  const runs = useMemo(() => (rows ? runSummaries(rows) : undefined), [rows])

  const list = useList<RunSummary>({
    query: { data: runs, isPending: query.isPending, isError: query.isError, refetch: query.refetch },
    sorters: {
      month: (a, b) => a.month.localeCompare(b.month),
      net: (a, b) => a.net - b.net,
    },
    initialSort: { key: 'month', dir: 'desc' },
  })

  const latest = runs?.[0]

  const columns: Column<RunSummary>[] = [
    {
      key: 'month',
      header: t('pr.col.month'),
      mobile: 'primary',
      sortable: true,
      cell: (row) => <span className="font-medium text-ink-900">{formatMonth(row.month)}</span>,
    },
    {
      key: 'count',
      header: t('pr.col.employees'),
      mobile: 'meta',
      cell: (row) => <span className="tabular text-ink-600">{row.count}</span>,
    },
    { key: 'basic', header: t('pr.col.basic'), mobile: 'hidden', cell: (row) => <Money value={row.basic} /> },
    { key: 'bonuses', header: t('pr.col.bonuses'), mobile: 'hidden', cell: (row) => <Money value={row.bonuses} /> },
    { key: 'deductions', header: t('pr.col.deductions'), mobile: 'hidden', cell: (row) => <Money value={row.deductions} /> },
    {
      key: 'net',
      header: t('pr.col.net'),
      mobile: 'aside',
      sortable: true,
      cell: (row) => <Money value={row.net} strong />,
    },
  ]

  return (
    <div>
      <PageHeader
        title={t('pr.runs.title')}
        description={t('pr.runs.desc')}
        actions={
          <ButtonLink to="/payroll/run" icon={Plus}>
            {t('pr.runs.run')}
          </ButtonLink>
        }
      />
      {latest && runs && (
        <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard label={t('pr.stat.latest')} value={Math.round(latest.net)} suffix="₪" />
          <StatCard label={t('pr.stat.paid')} value={latest.count} />
          <StatCard label={t('pr.stat.avg')} value={Math.round(latest.net / Math.max(1, latest.count))} suffix="₪" />
          <StatCard label={t('pr.stat.runs')} value={runs.length} />
        </div>
      )}
      <ListPanel
        list={list}
        columns={columns}
        hideSearch
        rowKey={(row) => row.month}
        rowHref={(row) => `/payroll/runs/${monthKey(row.month)}`}
        rowLabel={(row) => formatMonth(row.month)}
        caption={t('pr.runs.caption')}
        noun="run"
        empty={
          <EmptyState
            icon={Banknote}
            title={t('pr.runs.empty')}
            action={<ButtonLink to="/payroll/run">{t('pr.runs.run')}</ButtonLink>}
          />
        }
      />
    </div>
  )
}

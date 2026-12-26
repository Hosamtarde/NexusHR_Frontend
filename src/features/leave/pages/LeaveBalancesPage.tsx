import { useState } from 'react'
import { CalendarDays, Pencil } from 'lucide-react'
import { PageHeader } from '@/components/layout'
import { ListPanel, PersonCell, usePagedList, type FilterDef } from '@/components/shared'
import { Button, ConfirmDialog, EmptyState, IconButton, Select, useToast, type Column } from '@/components/ui'
import { useI18n } from '@/i18n'
import { cn } from '@/lib/cn'
import { formatNumber, fullName } from '@/lib/format'
import { leaveApi } from '../api'
import { isLow, remaining } from '../balance'
import { BalanceModal } from '../components/BalanceModal'
import { leaveBalancesKey, useCalculateBalances, useLeaveTypes } from '../hooks'
import { dictionary } from '../i18n'
import type { EmployeeLeaveBalance } from '../types'

const currentYear = new Date().getFullYear()

const yearOptions = [currentYear - 1, currentYear, currentYear + 1].map((value) => ({ value: String(value), label: String(value) }))

export default function LeaveBalancesPage() {
  const { t } = useI18n(dictionary)
  const toast = useToast()
  const [year, setYear] = useState(currentYear)
  const [editing, setEditing] = useState<EmployeeLeaveBalance | null>(null)
  const [calculating, setCalculating] = useState(false)
  const types = useLeaveTypes()
  const calculate = useCalculateBalances()

  const filters: FilterDef<EmployeeLeaveBalance>[] = [
    {
      key: 'type',
      label: t('lb.col.type'),
      allLabel: t('lb.allTypes'),
      options: (types.data ?? []).map((item) => ({ value: item.leave_type_id, label: item.type_name })),
      test: (row, value) => row.leave_type_id === Number(value),
    },
  ]

  const list = usePagedList<EmployeeLeaveBalance>({
    queryKey: [...leaveBalancesKey, 'paged', year],
    fetchPage: (params) => leaveApi.balances({ ...params, year }),
    search: (row) => fullName(row.user),
    filters,
  })

  const columns: Column<EmployeeLeaveBalance>[] = [
    {
      key: 'employee',
      header: t('lb.col.employee'),
      mobile: 'primary',
      cell: (row) => <PersonCell userId={row.user_id} name={fullName(row.user)} />,
    },
    { key: 'type', header: t('lb.col.type'), mobile: 'aside', cell: (row) => row.type_name },
    { key: 'total', header: t('lb.col.total'), cell: (row) => <span className="tabular">{formatNumber(row.total_days)}</span> },
    { key: 'carried', header: t('lb.col.carried'), cell: (row) => <span className="tabular">{formatNumber(row.carried_over)}</span> },
    { key: 'used', header: t('lb.col.used'), cell: (row) => <span className="tabular">{formatNumber(row.used_days)}</span> },
    {
      key: 'remaining',
      header: t('lb.col.remaining'),
      cell: (row) => (
        <span className={cn('tabular font-semibold', isLow(row) ? 'text-warning' : 'text-ink-900')}>{formatNumber(remaining(row))}</span>
      ),
    },
    {
      key: 'actions',
      header: <span className="sr-only">{t('k.actions')}</span>,
      mobile: 'hidden',
      align: 'end',
      cell: (row) => <IconButton icon={Pencil} size="sm" label={t('act.edit')} onClick={() => setEditing(row)} />,
    },
  ]

  const changeYear = (value: string) => {
    setYear(Number(value))
    list.setPage(1)
  }

  const confirmCalculate = () => {
    calculate.mutate(year, {
      onSuccess: (result) => {
        toast.success(t('lb.calcDone', { n: result.created + result.updated }))
        setCalculating(false)
      },
      onError: (failure: Error) => {
        toast.error(failure.message)
        setCalculating(false)
      },
    })
  }

  return (
    <div>
      <PageHeader
        title={t('lb.title')}
        actions={
          <Button variant="secondary" onClick={() => setCalculating(true)}>
            {t('lb.calc')}
          </Button>
        }
      />
      <ListPanel
        list={list}
        columns={columns}
        rowKey={(row) => row.balance_id}
        rowLabel={(row) => fullName(row.user)}
        caption={t('lb.title')}
        searchPlaceholder={t('lb.search')}
        noun="balance"
        empty={<EmptyState icon={CalendarDays} title={t('lb.empty')} />}
        toolbar={<Select aria-label={t('lb.year')} value={String(year)} onChange={(event) => changeYear(event.target.value)} options={yearOptions} />}
      />
      {editing && <BalanceModal key={editing.balance_id} balance={editing} name={fullName(editing.user)} onClose={() => setEditing(null)} />}
      <ConfirmDialog
        open={calculating}
        onClose={() => setCalculating(false)}
        onConfirm={confirmCalculate}
        loading={calculate.isPending}
        title={t('lb.calcTitle', { year })}
        description={t('lb.calcDesc')}
        confirmLabel={t('act.confirm')}
      />
    </div>
  )
}

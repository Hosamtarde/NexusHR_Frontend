import { CalendarDays, FilePlus2 } from 'lucide-react'
import { PageHeader } from '@/components/layout'
import { ButtonLink, EmptyState, ErrorState, Panel, SkeletonBlock } from '@/components/ui'
import { useI18n } from '@/i18n'
import { BalanceCard } from '../components/BalanceCard'
import { useLeaveTypes, useMyBalances } from '../hooks'
import { dictionary } from '../i18n'

export default function MyBalancePage() {
  const { t } = useI18n(dictionary)
  const balances = useMyBalances()
  const types = useLeaveTypes()
  const typeNames = new Map((types.data ?? []).map((item) => [item.leave_type_id, item.type_name]))
  const rows = balances.data ?? []

  const header = (
    <PageHeader
      title={t('lb.me.title')}
      actions={
        <ButtonLink to="/requests/new" icon={FilePlus2}>
          {t('lb.newRequest')}
        </ButtonLink>
      }
    />
  )

  if (balances.isPending) {
    return (
      <div>
        {header}
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((key) => (
            <Panel key={key}>
              <SkeletonBlock />
            </Panel>
          ))}
        </div>
      </div>
    )
  }

  if (balances.isError) {
    return (
      <div>
        {header}
        <Panel>
          <ErrorState onRetry={() => void balances.refetch()} />
        </Panel>
      </div>
    )
  }

  return (
    <div>
      {header}
      {rows.length === 0 ? (
        <Panel>
          <EmptyState icon={CalendarDays} title={t('lb.empty')} />
        </Panel>
      ) : (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-2 xl:grid-cols-3">
          {rows.map((balance) => (
            <BalanceCard key={balance.balance_id} balance={balance} name={typeNames.get(balance.leave_type_id) ?? ''} />
          ))}
        </div>
      )}
    </div>
  )
}

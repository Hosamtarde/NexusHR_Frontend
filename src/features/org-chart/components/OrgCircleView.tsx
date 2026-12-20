import type { ReactNode } from 'react'
import { Network } from 'lucide-react'
import { PersonCell } from '@/components/shared'
import { Badge, EmptyState, ErrorState, Panel, SkeletonRows } from '@/components/ui'
import { useI18n } from '@/i18n'
import { useOrgCircle } from '../hooks'
import { dictionary } from '../i18n'
import type { OrgPerson } from '../types'

export function OrgCircleView() {
  const { t } = useI18n(dictionary)
  const circle = useOrgCircle()

  if (circle.isPending) {
    return (
      <Panel>
        <SkeletonRows rows={6} />
      </Panel>
    )
  }
  if (circle.isError) return <ErrorState onRetry={() => void circle.refetch()} />
  if (!circle.data) return <EmptyState icon={Network} title={t('k.notFound')} />

  const { self, chain, peers, directReports } = circle.data
  const linkTo = (userId: number) => (self.role === 'hr_admin' ? `/employees/${userId}` : `/org-chart/${userId}`)

  const group = (title: string, people: OrgPerson[]): ReactNode => (
    <Panel title={title}>
      {people.length === 0 ? (
        <p className="text-sm text-ink-500">{t('k.none')}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {people.map((person) => (
            <li key={person.user_id}>
              <PersonCell
                userId={person.user_id}
                name={person.name}
                subtitle={person.position}
                to={linkTo(person.user_id)}
              />
            </li>
          ))}
        </ul>
      )}
    </Panel>
  )

  return (
    <div className="flex flex-col gap-6">
      <Panel title={t('oc.me')}>
        <div
          data-me="true"
          aria-current="true"
          className="flex flex-wrap items-center gap-3 rounded-surface border-2 border-brand-600 bg-brand-50 p-3"
        >
          <PersonCell userId={self.user_id} name={self.name} subtitle={self.position} to={linkTo(self.user_id)} />
          <Badge tone="brand">{t('oc.you')}</Badge>
        </div>
      </Panel>
      <div className="grid gap-6 md:grid-cols-3">
        {group(t('oc.chain'), chain)}
        {group(t('oc.peers'), peers)}
        {group(t('oc.direct'), directReports)}
      </div>
    </div>
  )
}

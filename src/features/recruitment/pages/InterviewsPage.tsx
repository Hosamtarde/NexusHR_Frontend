import { useMemo, useState } from 'react'
import { CalendarClock } from 'lucide-react'
import { PageHeader } from '@/components/layout'
import { ButtonLink, EmptyState, ErrorState, Panel, SkeletonBlock } from '@/components/ui'
import { useI18n } from '@/i18n'
import { formatDate, formatShortDate, formatWeekday } from '@/lib/format'
import { InterviewCard } from '../components/InterviewCard'
import { useApplications } from '../hooks'
import { dictionary } from '../i18n'
import { groupByDay, splitInterviews, todayIso } from '../utils'

export function InterviewsPage() {
  const { t } = useI18n(dictionary)
  const query = useApplications()
  const [now] = useState(() => Date.now())
  const [today] = useState(todayIso)
  const rows = query.data?.data
  const { upcoming, past } = useMemo(() => splitInterviews(rows ?? [], now), [rows, now])
  const days = useMemo(() => groupByDay(upcoming), [upcoming])

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('rc.int.title')} />
      {query.isPending ? (
        <Panel>
          <SkeletonBlock />
        </Panel>
      ) : !rows ? (
        <Panel>
          <ErrorState onRetry={() => void query.refetch()} />
        </Panel>
      ) : (
        <>
          {upcoming.length === 0 ? (
            <Panel>
              <EmptyState
                icon={CalendarClock}
                title={t('rc.int.emptyTitle')}
                action={
                  <ButtonLink to="/recruitment" variant="secondary">
                    {t('rc.list.title')}
                  </ButtonLink>
                }
              />
            </Panel>
          ) : (
            days.map(([day, items]) => (
              <section key={day} aria-label={formatDate(day)}>
                <h2 className="mb-3 text-md font-semibold text-ink-900">
                  {day === today ? t('rc.int.today') : formatWeekday(day)}{' '}
                  <span className="ms-1 text-sm font-normal text-ink-500">{formatShortDate(day)}</span>
                </h2>
                <ul className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2">
                  {items.map((item) => (
                    <InterviewCard key={item.application_id} application={item} />
                  ))}
                </ul>
              </section>
            ))
          )}
          {past.length > 0 && (
            <section>
              <h2 className="mb-3 text-md font-semibold text-ink-900">{t('rc.int.past')}</h2>
              <ul className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2">
                {past.map((item) => (
                  <InterviewCard key={item.application_id} application={item} muted />
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  )
}

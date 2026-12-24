import { Video } from 'lucide-react'
import { Link } from 'react-router'
import { ButtonLink, StatusBadge } from '@/components/ui'
import { useI18n } from '@/i18n'
import { cn } from '@/lib/cn'
import { formatTime } from '@/lib/format'
import { dictionary } from '../i18n'
import { useRecruitmentLabels } from '../labels'
import type { Application } from '../types'

interface InterviewCardProps {
  application: Application
  muted?: boolean
}

export function InterviewCard({ application, muted }: InterviewCardProps) {
  const { t } = useI18n(dictionary)
  const { status } = useRecruitmentLabels()
  const joinUrl = !muted && application.application_status === 'interview_scheduled' ? application.meeting_url : null

  return (
    <li className={cn('rounded-surface border border-ink-200/80 bg-white p-5 shadow-card', muted && 'opacity-75')}>
      <div className="flex items-start gap-4">
        <div className="grid w-[88px] shrink-0 place-items-center rounded-xl bg-brand-50 py-2 text-brand-700">
          <span className="tabular whitespace-nowrap text-md font-bold">{formatTime(application.interview_at)}</span>
        </div>
        <div className="min-w-0 flex-1">
          <Link to={`/recruitment/${application.application_id}`} className="font-semibold text-ink-900 hover:text-brand-700 hover:underline">
            {application.applicant_name}
          </Link>
          <p className="text-sm text-ink-600">{application.applied_position}</p>
        </div>
        <StatusBadge value={status(application.application_status)} />
      </div>
      <div className="mt-4 flex flex-wrap gap-2 border-t border-ink-100 pt-4">
        {joinUrl && (
          <a
            href={joinUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-9 items-center gap-2 rounded-control bg-brand-600 px-3.5 text-base font-medium text-white shadow-sm hover:bg-brand-700"
          >
            <Video className="size-[18px]" strokeWidth={1.75} aria-hidden />
            {t('rc.int.join')}
          </a>
        )}
        <ButtonLink to={`/recruitment/${application.application_id}`} variant="secondary">
          {t('rc.int.open')}
        </ButtonLink>
      </div>
    </li>
  )
}

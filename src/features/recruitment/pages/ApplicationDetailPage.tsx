import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { CalendarClock, CalendarPlus, CheckCircle2, Inbox, Trash2, UserCheck, Video, XCircle } from 'lucide-react'
import { ActionBar, BackLink, DetailGrid, DetailHero, RichTimeline, type RichStep } from '@/components/shared'
import {
  Button,
  ButtonLink,
  ConfirmDialog,
  DescriptionList,
  EmptyState,
  ErrorState,
  Panel,
  SkeletonBlock,
  StatusBadge,
  useToast,
} from '@/components/ui'
import { useI18n } from '@/i18n'
import { formatDate, formatDateTime } from '@/lib/format'
import { CvCard } from '../components/CvCard'
import { useApplication, useRemoveApplication, useSetApplicationStatus } from '../hooks'
import { dictionary } from '../i18n'
import { useRecruitmentLabels } from '../labels'
import { nextStatuses, stageStatuses, type ApplicationDialog, type RecruitmentStatus } from '../types'
import { isFinished } from '../utils'

type DecisionStatus = 'shortlisted' | 'accepted' | 'rejected'

const doneKeys = {
  shortlisted: 'rc.act.done.shortlisted',
  accepted: 'rc.act.done.accepted',
  rejected: 'rc.act.done.rejected',
} as const satisfies Record<DecisionStatus, string>

const errorStatus = (error: unknown) =>
  typeof error === 'object' && error !== null && 'status' in error && typeof error.status === 'number' ? error.status : undefined

export function ApplicationDetailPage() {
  const { t } = useI18n(dictionary)
  const { id } = useParams()
  const applicationId = Number(id)
  const navigate = useNavigate()
  const toast = useToast()
  const { status } = useRecruitmentLabels()
  const query = useApplication(applicationId)
  const setStatus = useSetApplicationStatus()
  const remove = useRemoveApplication()
  const [dialog, setDialog] = useState<ApplicationDialog | null>(null)
  const application = query.data

  if (query.isPending) {
    return (
      <Panel>
        <SkeletonBlock />
      </Panel>
    )
  }

  if (!application) {
    const code = errorStatus(query.error)
    if (code === 404 || code === 403) {
      return (
        <Panel>
          <EmptyState
            icon={Inbox}
            title={t('rc.detail.notFound')}
            action={
              <ButtonLink to="/recruitment" variant="secondary">
                {t('rc.detail.back')}
              </ButtonLink>
            }
          />
        </Panel>
      )
    }
    return (
      <Panel>
        <ErrorState onRetry={() => void query.refetch()} />
      </Panel>
    )
  }

  const current = application.application_status
  const available = nextStatuses[current]
  const finished = isFinished(application)
  const rejected = current === 'rejected'
  const accepted = current === 'accepted'
  const reached = rejected ? (application.interview_at ? stageStatuses : stageStatuses.slice(0, 1)) : stageStatuses
  const index = stageStatuses.indexOf(current)

  const stageTime = (stage: RecruitmentStatus) =>
    stage === 'pending'
      ? formatDate(application.submission_date)
      : stage === 'interview_scheduled' && application.interview_at
        ? formatDateTime(application.interview_at)
        : undefined

  const steps: RichStep[] = [
    ...reached.map(
      (stage, position): RichStep => ({
        title: status(stage).label,
        state: rejected || accepted || index > position ? 'done' : index === position ? 'current' : 'next',
        tone: 'success',
        time: stageTime(stage),
      }),
    ),
    ...(rejected || accepted
      ? [{ title: status(current).label, state: 'done' as const, tone: accepted ? ('success' as const) : ('danger' as const) }]
      : []),
  ]

  const closeDialog = () => setDialog(null)

  const decide = (next: DecisionStatus) => {
    setStatus.mutate(
      { id: application.application_id, status: next },
      {
        onSuccess: () => {
          toast.success(t(doneKeys[next]))
          closeDialog()
        },
        onError: (error) => {
          toast.error(error.message)
          closeDialog()
        },
      },
    )
  }

  const confirm = () => {
    if (dialog === 'delete') {
      remove.mutate(application.application_id, {
        onSuccess: () => {
          toast.success(t('rc.detail.deleted'))
          navigate('/recruitment')
        },
        onError: (error) => {
          toast.error(error.message)
          closeDialog()
        },
      })
    } else if (dialog) {
      decide(dialog)
    }
  }

  const meeting = application.meeting_url
  const dialogTitle =
    dialog === 'delete' ? t('rc.detail.deleteTitle') : dialog === 'accepted' ? t('rc.act.acceptTitle') : t('rc.act.rejectTitle')
  const dialogDescription =
    dialog === 'delete'
      ? t('rc.detail.deleteDesc')
      : dialog === 'accepted'
        ? t('rc.act.acceptDesc', { name: application.applicant_name })
        : t('rc.act.rejectDesc', { name: application.applicant_name })
  const confirmLabel =
    dialog === 'delete' ? t('rc.act.confirmDelete') : dialog === 'accepted' ? t('rc.act.confirmAccept') : t('rc.act.confirmReject')

  return (
    <div>
      <BackLink to="/recruitment" label={t('rc.detail.back')} />
      <DetailHero
        name={application.applicant_name}
        eyebrow={t('rc.detail.title', { id: application.application_id })}
        position={application.applied_position}
        badge={<StatusBadge value={status(current)} />}
        stats={[
          { label: t('rc.detail.submitted'), value: formatDate(application.submission_date) },
          { label: t('rc.detail.interview'), value: application.interview_at ? formatDateTime(application.interview_at) : t('rc.detail.noInterview') },
        ]}
      />
      <DetailGrid
        main={
          <>
            <Panel title={t('rc.detail.info')}>
              <DescriptionList
                columns={2}
                items={[
                  { label: t('rc.detail.email'), value: <span dir="ltr" className="break-all">{application.email}</span> },
                  { label: t('rc.detail.phone'), value: application.phone_number ? <span dir="ltr">{application.phone_number}</span> : '—' },
                  ...(meeting
                    ? [
                        {
                          label: finished ? t('rc.detail.meetingDone') : t('rc.detail.meeting'),
                          wide: true,
                          value: finished ? (
                            <span className="inline-flex items-center gap-1.5 text-ink-500" dir="ltr">
                              <Video className="size-4" strokeWidth={1.75} />
                              {meeting}
                            </span>
                          ) : (
                            <a href={meeting} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-medium text-brand-700 hover:underline" dir="ltr">
                              <Video className="size-4" strokeWidth={1.75} />
                              {meeting}
                            </a>
                          ),
                        },
                      ]
                    : []),
                ]}
              />
            </Panel>
            <Panel title={t('rc.detail.cv')}>
              <CvCard application={application} />
            </Panel>
          </>
        }
        side={
          <Panel title={t('rc.detail.stage')}>
            <RichTimeline steps={steps} />
          </Panel>
        }
      />
      <ActionBar
        aside={
          <Button variant="ghost" icon={Trash2} className="text-danger hover:bg-danger-bg hover:text-danger" onClick={() => setDialog('delete')}>
            {t('rc.detail.delete')}
          </Button>
        }
      >
        {current === 'pending' && (
          <Button icon={UserCheck} loading={setStatus.isPending} onClick={() => decide('shortlisted')}>
            {t('rc.act.shortlist')}
          </Button>
        )}
        {current === 'shortlisted' && (
          <ButtonLink to={`/recruitment/${application.application_id}/schedule`} icon={CalendarPlus}>
            {t('rc.act.schedule')}
          </ButtonLink>
        )}
        {current === 'interview_scheduled' && (
          <>
            <ButtonLink to={`/recruitment/${application.application_id}/schedule`} variant="secondary" icon={CalendarClock}>
              {t('rc.act.reschedule')}
            </ButtonLink>
            <Button icon={CheckCircle2} onClick={() => setDialog('accepted')}>
              {t('rc.act.accept')}
            </Button>
          </>
        )}
        {available.includes('rejected') && (
          <Button variant="dangerOutline" icon={XCircle} onClick={() => setDialog('rejected')}>
            {t('rc.act.reject')}
          </Button>
        )}
      </ActionBar>
      <ConfirmDialog
        open={dialog !== null}
        onClose={closeDialog}
        onConfirm={confirm}
        loading={setStatus.isPending || remove.isPending}
        title={dialogTitle}
        description={dialogDescription}
        confirmLabel={confirmLabel}
        tone={dialog === 'accepted' ? 'primary' : 'danger'}
      />
    </div>
  )
}

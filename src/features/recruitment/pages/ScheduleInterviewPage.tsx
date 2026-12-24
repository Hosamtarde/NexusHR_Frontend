import { useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import { CalendarClock, Inbox } from 'lucide-react'
import { PageHeader } from '@/components/layout'
import { Button, ButtonLink, DescriptionList, EmptyState, ErrorState, Field, Input, Panel, SkeletonBlock, useToast } from '@/components/ui'
import { useI18n } from '@/i18n'
import { formatDate, formatTime } from '@/lib/format'
import { useApplication, useScheduleInterview } from '../hooks'
import { dictionary } from '../i18n'
import type { Application, ScheduleForm } from '../types'
import { addDaysIso, canSchedule, isPastInterview, splitInterview, toInterviewIso, todayIso } from '../utils'

const errorStatus = (error: unknown) =>
  typeof error === 'object' && error !== null && 'status' in error && typeof error.status === 'number' ? error.status : undefined

function ScheduleFields({ application }: { application: Application }) {
  const { t } = useI18n(dictionary)
  const navigate = useNavigate()
  const toast = useToast()
  const schedule = useScheduleInterview()
  const [form, setForm] = useState<ScheduleForm>(() => splitInterview(application.interview_at, addDaysIso(todayIso(), 3)))
  const [touched, setTouched] = useState(false)
  const [past, setPast] = useState(false)

  const update = (key: keyof ScheduleForm) => (value: string) => {
    setForm((current) => ({ ...current, [key]: value }))
    setPast(false)
  }

  const missing = !form.date || !form.time
  const dateError = missing ? t('rc.sch.errDate') : past ? t('rc.sch.errPast') : undefined

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setTouched(true)
    if (missing) return
    if (isPastInterview(form, Date.now())) {
      setPast(true)
      return
    }
    schedule.mutate(
      { id: application.application_id, interviewAt: toInterviewIso(form) },
      {
        onSuccess: () => {
          toast.success(t('rc.sch.done'), t('rc.sch.doneDesc'))
          navigate('/recruitment/interviews')
        },
        onError: (error) => toast.error(error.message),
      },
    )
  }

  return (
    <div>
      <PageHeader title={t('rc.sch.title')} description={t('rc.sch.desc', { name: application.applicant_name })} />
      <form onSubmit={submit} noValidate className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Panel>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label={t('rc.sch.date')} error={touched ? dateError : undefined}>
              <Input type="date" value={form.date} onChange={(event) => update('date')(event.target.value)} />
            </Field>
            <Field label={t('rc.sch.time')}>
              <Input type="time" value={form.time} onChange={(event) => update('time')(event.target.value)} />
            </Field>
            <div className="sm:col-span-2">
              <p className="text-sm font-medium text-ink-800">{t('rc.sch.link')}</p>
              <p className="mt-1 text-sm text-ink-500" dir="ltr">
                {application.meeting_url ?? t('rc.sch.linkAuto')}
              </p>
            </div>
          </div>
          <div className="mt-6 flex justify-end gap-2 border-t border-ink-100 pt-5">
            <ButtonLink to={`/recruitment/${application.application_id}`} variant="secondary">
              {t('rc.act.cancel')}
            </ButtonLink>
            <Button type="submit" loading={schedule.isPending}>
              {t('rc.sch.save')}
            </Button>
          </div>
        </Panel>
        <Panel title={t('rc.sch.summary')}>
          <DescriptionList
            columns={1}
            items={[
              { label: t('rc.col.applicant'), value: application.applicant_name },
              { label: t('rc.col.job'), value: application.applied_position },
              { label: t('rc.detail.interview'), value: missing ? '—' : `${formatDate(form.date)} · ${formatTime(form.time)}` },
            ]}
          />
        </Panel>
      </form>
    </div>
  )
}

export function ScheduleInterviewPage() {
  const { t } = useI18n(dictionary)
  const { id } = useParams()
  const query = useApplication(Number(id))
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

  if (!canSchedule(application)) {
    return (
      <Panel>
        <EmptyState
          icon={CalendarClock}
          title={t('rc.sch.notAllowed')}
          action={
            <ButtonLink to={`/recruitment/${application.application_id}`} variant="secondary">
              {t('rc.detail.back')}
            </ButtonLink>
          }
        />
      </Panel>
    )
  }

  return <ScheduleFields key={application.application_id} application={application} />
}

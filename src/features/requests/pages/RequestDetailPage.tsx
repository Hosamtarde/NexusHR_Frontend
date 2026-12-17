import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { CircleCheck, CircleX, FileText, Trash2 } from 'lucide-react'
import { useAuth } from '@/app/auth/context'
import { ActionBar, BackLink, DetailGrid, DetailHero, PersonCell, RichTimeline, useEmployeeCard, type RichStep } from '@/components/shared'
import {
  Button,
  ButtonLink,
  ConfirmDialog,
  DataTable,
  DescriptionList,
  EmptyState,
  ErrorState,
  Panel,
  SkeletonBlock,
  StatusBadge,
  useToast,
} from '@/components/ui'
import { RequestBalance } from '@/features/leave/components/RequestBalance'
import { useI18n } from '@/i18n'
import { daysBetween, formatDate, formatDateTime, formatMoney, fullName } from '@/lib/format'
import { useLoanSchedule, useRemoveRequest, useRequest, useRequests, useReviewRequest } from '../hooks'
import { dictionary } from '../i18n'
import { useRequestLabels } from '../labels'
import type { HrRequest, ReviewDecision } from '../types'

type Dialog = ReviewDecision | 'delete' | null

const errorStatus = (error: unknown) =>
  typeof error === 'object' && error !== null && 'status' in error && typeof error.status === 'number' ? error.status : undefined

function Overlaps({ request, all }: { request: HrRequest; all: HrRequest[] }) {
  const { t } = useI18n(dictionary)
  const labels = useRequestLabels()
  const start = request.start_date
  const end = request.end_date
  if (!start || !end) return null
  const rows = all.filter(
    (other) =>
      other.request_id !== request.request_id &&
      other.request_type === 'leave' &&
      other.request_status !== 'rejected' &&
      other.start_date !== null &&
      other.end_date !== null &&
      other.start_date <= end &&
      other.end_date >= start,
  )
  return (
    <div>
      <p className="mb-2 text-sm font-medium text-ink-800">{t('rq.ds.overlap')}</p>
      {rows.length === 0 ? (
        <p className="text-sm text-ink-500">{t('rq.ds.noOverlap')}</p>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {rows.map((row) => (
            <li key={row.request_id} className="flex items-center justify-between gap-3">
              <PersonCell
                userId={row.user_id}
                name={fullName(row.user)}
                src={row.user.profile_image}
                size="xs"
                subtitle={`${formatDate(row.start_date)} – ${formatDate(row.end_date)}`}
              />
              <StatusBadge value={labels.statusLabel(row.request_status)} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function DecisionSupport({ request, all }: { request: HrRequest; all: HrRequest[] }) {
  const { t } = useI18n(dictionary)
  const { role } = useAuth()
  const labels = useRequestLabels()
  const earlier = all
    .filter((item) => item.user_id === request.user_id && item.request_id !== request.request_id)
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 4)
  return (
    <Panel title={t('rq.ds.title')}>
      <div className="flex flex-col gap-5">
        {request.request_type === 'leave' && request.leave_type_id !== null && request.start_date && request.end_date && (
          <RequestBalance
            userId={request.user_id}
            leaveTypeId={request.leave_type_id}
            year={Number(request.start_date.slice(0, 4))}
            days={daysBetween(request.start_date, request.end_date)}
            enabled={role === 'hr_admin'}
          />
        )}
        <Overlaps request={request} all={all} />
        <div>
          <p className="mb-2 text-sm font-medium text-ink-800">{t('rq.ds.history')}</p>
          {earlier.length === 0 ? (
            <p className="text-sm text-ink-500">{t('rq.ds.noHistory')}</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {earlier.map((item) => (
                <li key={item.request_id} className="flex items-center justify-between gap-3 text-sm">
                  <Link to={`/requests/${item.request_id}`} className="min-w-0 truncate text-brand-700 hover:underline">
                    {labels.title(item)}
                  </Link>
                  <StatusBadge value={labels.statusLabel(item.request_status)} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Panel>
  )
}

export function RequestDetailPage() {
  const { t } = useI18n(dictionary)
  const { id } = useParams()
  const requestId = Number(id)
  const navigate = useNavigate()
  const toast = useToast()
  const { user, role } = useAuth()
  const labels = useRequestLabels()
  const query = useRequest(requestId)
  const list = useRequests()
  const review = useReviewRequest()
  const remove = useRemoveRequest()
  const [dialog, setDialog] = useState<Dialog>(null)
  const request = query.data
  const card = useEmployeeCard(request?.user_id ?? 0, request !== undefined)
  const showSchedule = role === 'hr_admin' && request?.request_type === 'loan' && request.request_status === 'approved'
  const schedule = useLoanSchedule(requestId, showSchedule)
  const me = user?.user_id ?? -1

  if (query.isPending) {
    return (
      <Panel>
        <SkeletonBlock />
      </Panel>
    )
  }

  if (!request) {
    const status = errorStatus(query.error)
    if (status === 404 || status === 403) {
      return (
        <Panel>
          <EmptyState
            icon={FileText}
            title={t('rq.detail.notFound')}
            action={
              <ButtonLink to="/requests" variant="secondary">
                {t('rq.detail.back')}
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

  const pending = request.request_status === 'pending'
  const reviewable = pending && (role === 'hr_admin' || (role === 'manager' && request.user_id !== me))
  const deletable = pending && (request.user_id === me || role === 'hr_admin' || role === 'manager')
  const days = request.start_date && request.end_date ? daysBetween(request.start_date, request.end_date) : 0
  const requester = fullName(request.user)
  const reviewerName = fullName(request.reviewer)
  const installments = schedule.data?.installments ?? []

  const steps: RichStep[] = [
    { title: t('rq.step.submitted', { name: requester }), time: formatDateTime(request.created_at), userId: request.user_id, name: requester, state: 'done' },
    pending
      ? { title: t('rq.step.review'), note: t('rq.step.nextHr'), state: 'current' }
      : {
          title: t(request.request_status === 'approved' ? 'rq.detail.approvedBy' : 'rq.detail.rejectedBy', { name: reviewerName }),
          userId: request.reviewed_by ?? undefined,
          name: reviewerName,
          state: 'done',
          tone: request.request_status === 'approved' ? 'success' : 'danger',
        },
    ...(pending ? [{ title: t('rq.step.done'), state: 'next' as const }] : []),
  ]

  const monthly = request.loan_amount ? Math.round((request.loan_amount / (request.repayment_period ?? 1)) * 100) / 100 : 0

  const stats = [
    { label: t('rq.stat.type'), value: labels.title(request) },
    ...(request.start_date
      ? [
          {
            label: t('rq.stat.period'),
            value: request.start_date === request.end_date ? formatDate(request.start_date) : `${formatDate(request.start_date)} – ${formatDate(request.end_date)}`,
          },
        ]
      : []),
    ...(days > 0 ? [{ label: t('rq.stat.duration'), value: t('req.days', { n: days }) }] : []),
    ...(request.loan_amount
      ? [
          { label: t('rq.stat.amount'), value: formatMoney(request.loan_amount) },
          { label: t('rq.stat.monthly'), value: formatMoney(monthly) },
        ]
      : []),
    { label: t('rq.stat.submitted'), value: formatDate(request.created_at) },
  ].slice(0, 4)

  const closeDialog = () => setDialog(null)

  const confirm = () => {
    if (dialog === 'delete') {
      remove.mutate(request.request_id, {
        onSuccess: () => {
          toast.success(t('rq.detail.deleted'))
          navigate('/requests')
        },
        onError: (error) => {
          toast.error(error.message)
          closeDialog()
        },
      })
    } else if (dialog) {
      review.mutate(
        { id: request.request_id, body: { status: dialog } },
        {
          onSuccess: () => {
            toast.success(t(dialog === 'approved' ? 'rq.review.approved' : 'rq.review.rejected'))
            closeDialog()
          },
          onError: (error) => {
            toast.error(error.message)
            closeDialog()
          },
        },
      )
    }
  }

  return (
    <div>
      <BackLink to={reviewable ? '/requests/approvals' : '/requests'} label={t('rq.detail.back')} />
      <DetailHero
        name={requester}
        src={request.user.profile_image}
        userId={request.user_id}
        eyebrow={t('rq.detail.title', { id: request.request_id })}
        position={card.data?.position}
        department={card.data?.department}
        personTo={role === 'hr_admin' ? `/employees/${request.user_id}` : `/org-chart/${request.user_id}`}
        badge={<StatusBadge value={labels.statusLabel(request.request_status)} />}
        stats={stats}
      />
      <DetailGrid
        main={
          <>
            <Panel title={labels.title(request)}>
              <DescriptionList
                columns={2}
                items={[
                  { label: t('rq.detail.reason'), value: request.reason, wide: true },
                  ...(request.attachment
                    ? [
                        {
                          label: t('rq.detail.attachment'),
                          value: (
                            <span className="inline-flex items-center gap-2 rounded-control border border-ink-200 px-3 py-1.5 text-sm" dir="ltr">
                              <FileText className="size-4 text-danger" strokeWidth={1.75} />
                              {request.attachment}
                            </span>
                          ),
                          wide: true,
                        },
                      ]
                    : []),
                  ...(request.loan_amount ? [{ label: t('rq.detail.installments'), value: request.repayment_period }] : []),
                  ...(request.reviewed_by && request.reviewer
                    ? [
                        {
                          label: t('rq.detail.reviewer'),
                          value: <PersonCell userId={request.reviewed_by} name={reviewerName} src={request.reviewer.profile_image} size="xs" />,
                        },
                      ]
                    : []),
                ]}
              />
            </Panel>
            {installments.length > 0 && (
              <Panel title={t('rq.detail.schedule')} flush>
                <DataTable
                  rows={installments}
                  rowKey={(row) => row.installment_no}
                  columns={[
                    { key: 'no', header: t('rq.rep.no'), mobile: 'primary', cell: (row) => <span className="tabular font-medium">{row.installment_no}</span> },
                    { key: 'due', header: t('rq.rep.due'), cell: (row) => <span className="tabular">{formatDate(row.due_date)}</span> },
                    { key: 'amount', header: t('rq.rep.amount'), cell: (row) => <span className="tabular">{formatMoney(row.amount)}</span> },
                    {
                      key: 'status',
                      header: t('rq.rep.status'),
                      mobile: 'aside',
                      cell: (row) => <StatusBadge value={labels.repaymentLabel(row.repayment_status)} />,
                    },
                  ]}
                />
              </Panel>
            )}
            {reviewable && list.data && <DecisionSupport request={request} all={list.data} />}
          </>
        }
        side={
          <Panel title={t('rq.detail.status')}>
            <RichTimeline steps={steps} />
          </Panel>
        }
      />
      <ActionBar>
        {deletable && (
          <Button variant="ghost" icon={Trash2} onClick={() => setDialog('delete')}>
            {t('rq.detail.cancel')}
          </Button>
        )}
        {reviewable && (
          <>
            <Button variant="dangerOutline" icon={CircleX} onClick={() => setDialog('rejected')}>
              {t('act.reject')}
            </Button>
            <Button icon={CircleCheck} onClick={() => setDialog('approved')}>
              {t('act.approve')}
            </Button>
          </>
        )}
      </ActionBar>
      <ConfirmDialog
        open={dialog !== null}
        onClose={closeDialog}
        onConfirm={confirm}
        loading={review.isPending || remove.isPending}
        title={dialog === 'delete' ? t('rq.detail.cancelTitle') : t(dialog === 'rejected' ? 'rq.review.rejectTitle' : 'rq.review.approveTitle')}
        description={
          dialog === 'delete'
            ? t('rq.detail.cancelDesc')
            : t(dialog === 'rejected' ? 'rq.review.rejectDesc' : 'rq.review.approveDesc', { name: requester })
        }
        confirmLabel={dialog === 'delete' ? t('act.delete') : t(dialog === 'rejected' ? 'act.reject' : 'act.approve')}
        tone={dialog === 'rejected' || dialog === 'delete' ? 'danger' : 'primary'}
      />
    </div>
  )
}

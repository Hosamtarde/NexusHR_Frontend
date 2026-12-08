import { useMemo, useState } from 'react'
import { FilePlus2, Inbox } from 'lucide-react'
import { useAuth } from '@/app/auth/context'
import { PageHeader } from '@/components/layout'
import { ListPanel } from '@/components/shared/ListKit'
import { useList, type FilterDef } from '@/components/shared/useList'
import { ButtonLink, ConfirmDialog, EmptyState, useToast } from '@/components/ui'
import { useI18n } from '@/i18n'
import { fullName } from '@/lib/format'
import { useRequestColumns } from '../components/useRequestColumns'
import { useRequests, useReviewRequest } from '../hooks'
import { dictionary } from '../i18n'
import { useRequestLabels } from '../labels'
import type { HrRequest, RequestStatus, RequestType, RequestsMode, ReviewDecision } from '../types'

const statuses: RequestStatus[] = ['pending', 'approved', 'rejected']
const types: RequestType[] = ['leave', 'loan', 'permission', 'custom']

interface Target {
  request: HrRequest
  decision: ReviewDecision
}

function RequestsListPage({ mode }: { mode: RequestsMode }) {
  const { t } = useI18n(dictionary)
  const toast = useToast()
  const { user, role } = useAuth()
  const labels = useRequestLabels()
  const query = useRequests()
  const review = useReviewRequest()
  const [target, setTarget] = useState<Target | null>(null)
  const me = user?.user_id ?? -1

  const rows = useMemo(() => {
    if (!query.data) return undefined
    if (mode === 'mine') return query.data.filter((row) => row.user_id === me)
    if (mode === 'pending') {
      return query.data
        .filter((row) => row.request_status === 'pending' && !(role === 'manager' && row.user_id === me))
        .slice()
        .sort((a, b) => a.created_at.localeCompare(b.created_at))
    }
    return query.data
  }, [query.data, mode, me, role])

  const filters: FilterDef<HrRequest>[] =
    mode === 'all'
      ? [
          {
            key: 'status',
            label: t('rq.col.status'),
            allLabel: t('rq.allStatuses'),
            options: statuses.map((value) => ({ value, label: labels.statusLabel(value).label })),
            test: (row, value) => row.request_status === value,
          },
          {
            key: 'type',
            label: t('rq.form.type'),
            allLabel: t('rq.allTypes'),
            options: types.map((value) => ({ value, label: labels.typeLabel(value) })),
            test: (row, value) => row.request_type === value,
          },
        ]
      : []

  const list = useList<HrRequest>({
    query: { data: rows, isPending: query.isPending, isError: query.isError, refetch: query.refetch },
    search: (row) => `${fullName(row.user)} ${labels.title(row)}`,
    filters,
  })

  const columns = useRequestColumns({
    showPerson: mode !== 'mine',
    onDecide: mode === 'pending' ? (request, decision) => setTarget({ request, decision }) : undefined,
  })

  const confirm = () => {
    if (!target) return
    review.mutate(
      { id: target.request.request_id, body: { status: target.decision } },
      {
        onSuccess: () => {
          toast.success(t(target.decision === 'approved' ? 'rq.review.approved' : 'rq.review.rejected'))
          setTarget(null)
        },
        onError: (error) => {
          toast.error(error.message)
          setTarget(null)
        },
      },
    )
  }

  const titleKey =
    mode === 'pending' ? 'rq.pending.title' : mode === 'mine' ? 'rq.my.title' : role === 'hr_admin' ? 'rq.all.title' : 'rq.team.title'

  const newRequest = (
    <ButtonLink to="/requests/new" icon={FilePlus2}>
      {t('rq.new')}
    </ButtonLink>
  )

  return (
    <div>
      <PageHeader title={t(titleKey)} actions={newRequest} />
      <ListPanel
        list={list}
        columns={columns}
        rowKey={(row) => row.request_id}
        rowHref={(row) => `/requests/${row.request_id}`}
        rowLabel={(row) => labels.title(row)}
        caption={t(titleKey)}
        searchPlaceholder={t('rq.search')}
        empty={
          mode === 'pending' ? (
            <EmptyState icon={Inbox} title={t('rq.empty.pendingTitle')} />
          ) : (
            <EmptyState icon={Inbox} title={t('rq.empty.title')} action={newRequest} />
          )
        }
      />
      <ConfirmDialog
        open={target !== null}
        onClose={() => setTarget(null)}
        onConfirm={confirm}
        loading={review.isPending}
        title={t(target?.decision === 'rejected' ? 'rq.review.rejectTitle' : 'rq.review.approveTitle')}
        description={t(target?.decision === 'rejected' ? 'rq.review.rejectDesc' : 'rq.review.approveDesc', {
          name: target ? fullName(target.request.user) : '',
        })}
        confirmLabel={t(target?.decision === 'rejected' ? 'act.reject' : 'act.approve')}
        tone={target?.decision === 'rejected' ? 'danger' : 'primary'}
      />
    </div>
  )
}

export function MyRequestsPage() {
  return <RequestsListPage mode="mine" />
}

export function ApprovalsPage() {
  return <RequestsListPage mode="pending" />
}

export function AllRequestsPage() {
  return <RequestsListPage mode="all" />
}
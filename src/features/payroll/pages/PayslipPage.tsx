import { useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import { FileX2, Pencil, Trash2 } from 'lucide-react'
import { useAuth } from '@/app/auth/context'
import { PersonCell } from '@/components/shared'
import { BackLink, DetailGrid, DetailHero } from '@/components/shared/DetailLayout'
import {
  Badge,
  Button,
  ButtonLink,
  ConfirmDialog,
  DescriptionList,
  EmptyState,
  ErrorState,
  Field,
  Input,
  Modal,
  Panel,
  Skeleton,
  useToast,
} from '@/components/ui'
import { useI18n } from '@/i18n'
import { formatDate, formatMoney, formatMonth } from '@/lib/format'
import { useMyPayslips, usePayslip, useRemovePayslip, useUpdatePayslip } from '../hooks'
import { dictionary } from '../i18n'
import { usePayrollPeople } from '../people'
import type { Payslip, PayslipForm } from '../types'
import { grossOf, parseAmount, round } from '../utils'

const isNotFound = (error: unknown) =>
  typeof error === 'object' && error !== null && 'status' in error && (error as { status: unknown }).status === 404

function EditPayslipModal({ slip, onClose }: { slip: Payslip; onClose: () => void }) {
  const { t } = useI18n(dictionary)
  const toast = useToast()
  const update = useUpdatePayslip()
  const [form, setForm] = useState<PayslipForm>({
    bonuses: String(slip.bonuses),
    deductions: String(slip.deductions),
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const bonuses = parseAmount(form.bonuses)
    const deductions = parseAmount(form.deductions)
    const next: Record<string, string> = {}
    if (bonuses === null) next.bonuses = t('pr.slip.errMoney')
    if (deductions === null) next.deductions = t('pr.slip.errMoney')
    setErrors(next)
    if (bonuses === null || deductions === null) return
    update.mutate(
      { id: slip.payroll_id, body: { bonuses, deductions } },
      {
        onSuccess: () => {
          toast.success(t('pr.slip.saved'))
          onClose()
        },
        onError: (error) => toast.error(error.message),
      },
    )
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={t('pr.slip.editTitle')}
      description={t('pr.slip.editDesc')}
      footer={
        <>
          <Button type="button" variant="secondary" onClick={onClose}>
            {t('act.cancel')}
          </Button>
          <Button type="submit" form="payslip-form" loading={update.isPending}>
            {t('act.save')}
          </Button>
        </>
      }
    >
      <form id="payslip-form" onSubmit={submit} noValidate className="flex flex-col gap-4">
        <Field label={t('pr.slip.bonuses')} error={errors.bonuses}>
          <Input inputMode="decimal" dir="ltr" value={form.bonuses} onChange={(event) => setForm({ ...form, bonuses: event.target.value })} />
        </Field>
        <Field label={t('pr.slip.deductions')} error={errors.deductions}>
          <Input inputMode="decimal" dir="ltr" value={form.deductions} onChange={(event) => setForm({ ...form, deductions: event.target.value })} />
        </Field>
      </form>
    </Modal>
  )
}

function PayslipView({ slip, isHr }: { slip: Payslip; isHr: boolean }) {
  const { t } = useI18n(dictionary)
  const navigate = useNavigate()
  const toast = useToast()
  const people = usePayrollPeople()
  const remove = useRemovePayslip()
  const [editing, setEditing] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const name = people.isPending ? '—' : people.nameOf(slip.user_id, slip.user) || `#${slip.user_id}`
  const month = formatMonth(slip.salary_month)
  const backTo = isHr ? '/payroll/payslips' : '/payroll/me'

  const confirmDelete = () => {
    remove.mutate(slip.payroll_id, {
      onSuccess: () => {
        toast.success(t('pr.slip.deleted'))
        navigate('/payroll/payslips')
      },
      onError: (error) => toast.error(error.message),
    })
  }

  return (
    <div>
      <BackLink to={backTo} label={isHr ? t('pr.all.title') : t('pr.slip.back')} />
      <DetailHero
        heading={t('pr.slip.title', { month })}
        name={name}
        position={people.positionOf(slip.user_id)}
        department={people.departmentOf(slip.user_id)}
        badge={<Badge tone="neutral">{t('pr.slip.issued', { date: formatDate(slip.generated_at) })}</Badge>}
        stats={[
          { label: t('pr.slip.month'), value: month },
          { label: t('pr.slip.net'), value: formatMoney(slip.net_salary) },
        ]}
        actions={
          isHr ? (
            <>
              <Button type="button" variant="secondary" icon={Pencil} onClick={() => setEditing(true)}>
                {t('act.edit')}
              </Button>
              <Button type="button" variant="danger" icon={Trash2} onClick={() => setDeleting(true)}>
                {t('act.delete')}
              </Button>
            </>
          ) : undefined
        }
      />
      <DetailGrid
        main={
          <>
            <Panel title={t('pr.slip.earnings')}>
              <DescriptionList
                columns={1}
                items={[
                  { label: t('pr.slip.basic'), value: formatMoney(slip.basic_salary) },
                  { label: t('pr.slip.bonuses'), value: formatMoney(slip.bonuses) },
                  { label: t('pr.slip.gross'), value: formatMoney(grossOf(slip)) },
                ]}
              />
            </Panel>
            <Panel title={t('pr.slip.deductions')}>
              <DescriptionList
                columns={1}
                items={[{ label: t('pr.slip.totalDed'), value: formatMoney(round(slip.deductions)) }]}
              />
            </Panel>
          </>
        }
        side={
          <>
            <Panel title={t('pr.slip.net')}>
              <p className="tabular text-3xl font-bold tracking-tight text-ink-900">{formatMoney(slip.net_salary)}</p>
            </Panel>
            <Panel title={t('pr.slip.owner')}>
              <PersonCell
                userId={slip.user_id}
                name={name}
                subtitle={people.positionOf(slip.user_id) ?? undefined}
                to={isHr ? `/org-chart/${slip.user_id}` : undefined}
              />
            </Panel>
          </>
        }
      />
      {editing && <EditPayslipModal slip={slip} onClose={() => setEditing(false)} />}
      <ConfirmDialog
        open={deleting}
        onClose={() => setDeleting(false)}
        onConfirm={confirmDelete}
        title={t('pr.slip.deleteTitle')}
        description={t('pr.slip.deleteDesc')}
        confirmLabel={t('act.delete')}
        tone="danger"
        loading={remove.isPending}
      />
    </div>
  )
}

function Missing({ isHr }: { isHr: boolean }) {
  const { t } = useI18n(dictionary)
  return (
    <EmptyState
      icon={FileX2}
      title={t('k.notFound')}
      description={t('k.notFoundDesc')}
      action={
        <ButtonLink to={isHr ? '/payroll/payslips' : '/payroll/me'} variant="secondary">
          {t('k.backToList')}
        </ButtonLink>
      }
    />
  )
}

function HrPayslip({ id }: { id: number }) {
  const query = usePayslip(id)
  if (query.isPending) return <Skeleton className="h-64 w-full" />
  if (query.isError) {
    return isNotFound(query.error) ? <Missing isHr /> : <ErrorState onRetry={() => void query.refetch()} />
  }
  if (!query.data) return <Missing isHr />
  return <PayslipView slip={query.data} isHr />
}

function OwnPayslip({ id }: { id: number }) {
  const query = useMyPayslips()
  if (query.isPending) return <Skeleton className="h-64 w-full" />
  if (query.isError) return <ErrorState onRetry={() => void query.refetch()} />
  const slip = query.data?.data.find((row) => row.payroll_id === id)
  if (!slip) return <Missing isHr={false} />
  return <PayslipView slip={slip} isHr={false} />
}

export function PayslipPage() {
  const { id } = useParams()
  const { role } = useAuth()
  const isHr = role === 'hr_admin'
  const payrollId = Number(id)
  if (!Number.isInteger(payrollId) || payrollId < 1) return <Missing isHr={isHr} />
  return isHr ? <HrPayslip id={payrollId} /> : <OwnPayslip id={payrollId} />
}

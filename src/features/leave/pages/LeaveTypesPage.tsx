import { useState } from 'react'
import { CalendarDays, Pencil, Plus, Trash2 } from 'lucide-react'
import { PageHeader } from '@/components/layout'
import { ListPanel, useList } from '@/components/shared'
import { Badge, Button, ConfirmDialog, EmptyState, IconButton, useToast, type Column } from '@/components/ui'
import { useI18n } from '@/i18n'
import type { Tone } from '@/lib/tones'
import { formatNumber } from '@/lib/format'
import { LeaveTypeModal } from '../components/LeaveTypeModal'
import { useLeaveTypes, useRemoveLeaveType } from '../hooks'
import { dictionary } from '../i18n'
import type { LeaveType, PaymentType } from '../types'

const paymentKeys = { paid: 'pay.paid', half_paid: 'pay.half_paid', unpaid: 'pay.unpaid' } as const

const paymentTones: Record<PaymentType, Tone> = { paid: 'success', half_paid: 'warning', unpaid: 'neutral' }

export default function LeaveTypesPage() {
  const { t } = useI18n(dictionary)
  const toast = useToast()
  const query = useLeaveTypes()
  const remove = useRemoveLeaveType()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<LeaveType | null>(null)
  const [removing, setRemoving] = useState<LeaveType | null>(null)

  const list = useList<LeaveType>({ query, search: (row) => row.type_name })

  const show = (type: LeaveType | null) => {
    setEditing(type)
    setOpen(true)
  }

  const confirmRemove = () => {
    if (!removing) return
    remove.mutate(removing.leave_type_id, {
      onSuccess: () => {
        toast.success(t('lt.deleted'))
        setRemoving(null)
      },
      onError: (failure: Error) => {
        toast.error(failure.message)
        setRemoving(null)
      },
    })
  }

  const columns: Column<LeaveType>[] = [
    { key: 'name', header: t('lt.col.name'), mobile: 'primary', cell: (row) => <span className="font-medium text-ink-900">{row.type_name}</span> },
    {
      key: 'payment',
      header: t('lt.col.payment'),
      mobile: 'aside',
      cell: (row) => (
        <Badge tone={paymentTones[row.payment_type]} dot>
          {t(paymentKeys[row.payment_type])}
        </Badge>
      ),
    },
    { key: 'days', header: t('lt.col.days'), cell: (row) => <span className="tabular">{formatNumber(row.default_days)}</span> },
    { key: 'tiers', header: t('lt.col.tiers'), cell: (row) => (row.uses_service_tiers ? t('lt.tiersYes') : t('lt.tiersNo')) },
    {
      key: 'actions',
      header: <span className="sr-only">{t('k.actions')}</span>,
      mobile: 'hidden',
      align: 'end',
      cell: (row) => (
        <span className="flex justify-end gap-1">
          <IconButton icon={Pencil} size="sm" label={t('act.edit')} onClick={() => show(row)} />
          <IconButton icon={Trash2} size="sm" label={t('act.delete')} onClick={() => setRemoving(row)} />
        </span>
      ),
    },
  ]

  const add = (
    <Button icon={Plus} onClick={() => show(null)}>
      {t('lt.add')}
    </Button>
  )

  return (
    <div>
      <PageHeader title={t('lt.title')} actions={add} />
      <ListPanel
        list={list}
        columns={columns}
        rowKey={(row) => row.leave_type_id}
        rowLabel={(row) => row.type_name}
        caption={t('lt.title')}
        searchPlaceholder={t('act.search')}
        noun="item"
        empty={<EmptyState icon={CalendarDays} title={t('lt.empty')} action={add} />}
      />
      {open && <LeaveTypeModal type={editing} onClose={() => setOpen(false)} />}
      <ConfirmDialog
        open={removing !== null}
        onClose={() => setRemoving(null)}
        onConfirm={confirmRemove}
        loading={remove.isPending}
        title={t('lt.deleteTitle')}
        description={t('lt.deleteDesc')}
        confirmLabel={t('act.delete')}
        tone="danger"
      />
    </div>
  )
}

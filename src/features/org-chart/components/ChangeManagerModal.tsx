import { useState, type FormEvent } from 'react'
import { Button, Field, Modal, Select, useToast } from '@/components/ui'
import { useI18n } from '@/i18n'
import { useChangeManager, useOrgList } from '../hooks'
import { dictionary } from '../i18n'
import type { OrgListRow } from '../types'

interface ChangeManagerModalProps {
  person: OrgListRow
  onClose: () => void
}

export function ChangeManagerModal({ person, onClose }: ChangeManagerModalProps) {
  const { t } = useI18n(dictionary)
  const toast = useToast()
  const change = useChangeManager()
  const candidates = useOrgList({ page: 1, limit: 100 })
  const [manager, setManager] = useState(String(person.reports_to ?? ''))
  const [error, setError] = useState('')
  const isRoot = person.reports_to === null

  const rows = candidates.data?.data ?? []
  const blocked = new Set<number>([person.user_id])
  let grew = true
  while (grew) {
    grew = false
    for (const row of rows) {
      if (row.reports_to !== null && blocked.has(row.reports_to) && !blocked.has(row.user_id)) {
        blocked.add(row.user_id)
        grew = true
      }
    }
  }

  const options = [
    ...(isRoot ? [{ value: '', label: t('oc.noManager') }] : []),
    ...rows.filter((row) => !blocked.has(row.user_id)).map((row) => ({ value: String(row.user_id), label: row.name })),
  ]

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const next = manager === '' ? null : Number(manager)
    if (next === person.reports_to) {
      onClose()
      return
    }
    change.mutate(
      { userId: person.user_id, managerId: next },
      {
        onSuccess: () => {
          toast.success(t('oc.changed', { name: person.name }))
          onClose()
        },
        onError: (failure) => setError(failure.message),
      },
    )
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={t('oc.changeTitle', { name: person.name })}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {t('act.cancel')}
          </Button>
          <Button type="submit" form="manager-form" disabled={change.isPending}>
            {t('act.save')}
          </Button>
        </>
      }
    >
      <form id="manager-form" onSubmit={submit} noValidate className="flex flex-col gap-4">
        <p className="text-sm text-ink-600">{t('oc.changeDesc')}</p>
        <Field label={t('k.manager')} error={error}>
          <Select
            value={manager}
            onChange={(event) => {
              setManager(event.target.value)
              setError('')
            }}
            options={options}
          />
        </Field>
        <p className="text-xs text-ink-500">{t('oc.cycleHint')}</p>
      </form>
    </Modal>
  )
}

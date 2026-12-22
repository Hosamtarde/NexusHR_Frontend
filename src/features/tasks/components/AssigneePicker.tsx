import { X } from 'lucide-react'
import { Field, IconButton, Select } from '@/components/ui'
import type { OrgListRow } from '@/features/org-chart/types'
import { useI18n } from '@/i18n'
import { dictionary } from '../i18n'

interface AssigneePickerProps {
  options: readonly OrgListRow[]
  value: number[]
  onChange: (value: number[]) => void
  error?: string
}

export function AssigneePicker({ options, value, onChange, error }: AssigneePickerProps) {
  const { t } = useI18n(dictionary)
  const names = new Map(options.map((row) => [row.user_id, row.name]))
  const available = options
    .filter((row) => !value.includes(row.user_id))
    .map((row) => ({ value: row.user_id, label: row.position ? `${row.name} · ${row.position}` : row.name }))

  return (
    <div className="flex flex-col gap-3">
      <Field label={t('ts.form.assignees')} error={error}>
        <Select
          value=""
          placeholder={t('ts.form.addAssignee')}
          options={available}
          onChange={(event) => {
            const id = Number(event.target.value)
            if (id) onChange([...value, id])
          }}
        />
      </Field>
      {value.length === 0 ? (
        <p className="text-sm text-ink-500">{t('ts.form.noneChosen')}</p>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {value.map((id) => (
            <li key={id} className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 py-1 ps-3 pe-1 text-sm font-medium text-brand-800">
              <span className="px-1">{names.get(id) ?? `#${id}`}</span>
              <IconButton
                icon={X}
                size="sm"
                label={t('act.remove')}
                onClick={() => onChange(value.filter((item) => item !== id))}
                className="size-6"
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

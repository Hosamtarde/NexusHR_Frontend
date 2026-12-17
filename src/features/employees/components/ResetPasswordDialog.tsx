import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { Button, ConfirmDialog, useToast } from '@/components/ui'
import { useI18n } from '@/i18n'
import { fullName } from '@/lib/format'
import { useResetPassword } from '../hooks'
import { dictionary } from '../i18n'
import { randomPassword } from '../password'
import type { Employee } from '../types'

interface Props {
  employee: Employee | null
  onClose: () => void
}

export function ResetPasswordDialog({ employee, onClose }: Props) {
  const { t } = useI18n(dictionary)
  const toast = useToast()
  const reset = useResetPassword()
  const [password, setPassword] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const name = employee ? fullName(employee.user) : ''

  const close = () => {
    setPassword(null)
    setCopied(false)
    onClose()
  }

  const confirm = () => {
    if (!employee) return
    const next = randomPassword()
    reset.mutate(
      { id: employee.user_id, password: next },
      {
        onSuccess: () => {
          setPassword(next)
          toast.success(t('em.reset.done', { name }))
        },
        onError: (error) => {
          toast.error(error.message)
          close()
        },
      },
    )
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(password ?? '')
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  if (password !== null) {
    return (
      <ConfirmDialog
        open={employee !== null}
        onClose={close}
        onConfirm={close}
        title={t('em.reset.shownTitle')}
        description={t('em.reset.shownDesc', { name })}
        confirmLabel={t('act.close')}
        tone="primary"
      >
        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between gap-3 rounded-lg border border-ink-200 bg-ink-50 px-3 py-2.5">
            <code dir="ltr" className="select-all font-mono text-base font-semibold text-ink-900">
              {password}
            </code>
            <Button size="sm" variant="secondary" icon={copied ? Check : Copy} onClick={copy}>
              {copied ? t('em.reset.copied') : t('em.reset.copy')}
            </Button>
          </div>
          <p className="text-sm text-ink-600">{t('em.reset.once')}</p>
        </div>
      </ConfirmDialog>
    )
  }

  return (
    <ConfirmDialog
      open={employee !== null}
      onClose={close}
      onConfirm={confirm}
      loading={reset.isPending}
      title={t('em.reset.title', { name })}
      description={t('em.reset.desc')}
      confirmLabel={t('em.reset.confirm')}
      tone="primary"
    />
  )
}
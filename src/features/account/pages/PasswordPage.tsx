import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Button, Field, Notice, Panel, PasswordInput, PasswordStrength, useToast } from '@/components/ui'
import { PageHeader } from '@/components/layout'
import { useI18n } from '@/i18n'
import { toApiError } from '@/lib/http'
import { dictionary } from '../i18n'
import { useChangePassword } from '../hooks'
import type { PasswordErrors, PasswordForm } from '../types'

const empty: PasswordForm = { current: '', next: '', confirm: '' }

export function PasswordPage() {
  const { t } = useI18n(dictionary)
  const toast = useToast()
  const change = useChangePassword()
  const [form, setForm] = useState<PasswordForm>(empty)
  const [errors, setErrors] = useState<PasswordErrors>({})
  const [serverMessages, setServerMessages] = useState<string[]>([])

  const set = (key: keyof PasswordForm) => (event: ChangeEvent<HTMLInputElement>) =>
    setForm((current) => ({ ...current, [key]: event.target.value }))

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const found: PasswordErrors = {}
    if (form.current.length === 0) found.current = t('k.required')
    if (form.next.length < 8) found.next = t('account.pw.min')
    else if (form.next === form.current) found.next = t('account.pw.same')
    if (form.confirm !== form.next) found.confirm = t('account.pw.mismatch')
    setErrors(found)
    setServerMessages([])
    if (Object.keys(found).length > 0) return
    change.mutate(
      { current_password: form.current, new_password: form.next },
      {
        onSuccess: () => {
          toast.success(t('account.pw.saved'))
          setForm(empty)
        },
        onError: (error) => {
          const failure = toApiError(error)
          const wrong = (failure.status === 400 || failure.status === 401) && failure.messages.some((message) => /current password/i.test(message))
          if (wrong) setErrors({ current: t('account.pw.wrong') })
          else setServerMessages(failure.messages)
        },
      },
    )
  }

  return (
    <div>
      <PageHeader title={t('account.pw.title')} />
      <div className="grid max-w-xl gap-6">
        <form onSubmit={submit} noValidate>
          <Panel>
            {serverMessages.length > 0 && (
              <div className="mb-4">
                <Notice tone="danger">
                  <ul>
                    {serverMessages.map((message) => (
                      <li key={message}>{message}</li>
                    ))}
                  </ul>
                </Notice>
              </div>
            )}
            <div className="flex flex-col gap-4">
              <Field label={t('account.pw.current')} error={errors.current} hint={t('account.pw.hint')}>
                <PasswordInput autoComplete="current-password" value={form.current} onChange={set('current')} />
              </Field>
              <Field label={t('account.pw.new')} error={errors.next}>
                <PasswordInput autoComplete="new-password" value={form.next} onChange={set('next')} />
              </Field>
              <PasswordStrength value={form.next} />
              <Field label={t('account.pw.confirm')} error={errors.confirm}>
                <PasswordInput autoComplete="new-password" value={form.confirm} onChange={set('confirm')} />
              </Field>
            </div>
            <div className="mt-6 flex justify-end">
              <Button type="submit" loading={change.isPending}>
                {t('account.pw.save')}
              </Button>
            </div>
          </Panel>
        </form>
      </div>
    </div>
  )
}
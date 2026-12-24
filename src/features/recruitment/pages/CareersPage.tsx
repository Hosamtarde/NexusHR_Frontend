import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { CheckCircle2 } from 'lucide-react'
import { LanguageSwitch, Logo } from '@/components/layout'
import { HeroBanner } from '@/components/shared'
import { Button, Field, FileDrop, Input, SuggestInput } from '@/components/ui'
import { useI18n } from '@/i18n'
import { toApiError } from '@/lib/http'
import { useApply } from '../hooks'
import { dictionary } from '../i18n'
import { useRecruitmentLabels } from '../labels'
import { applicantNameMax, applicantPhoneMax, appliedPositionMax, type ApplyForm, type ApplyFormErrors } from '../types'
import { isEmail } from '../utils'

const emptyForm: ApplyForm = { name: '', email: '', phone: '', position: '' }

export function CareersPage() {
  const { t } = useI18n(dictionary)
  const { jobs } = useRecruitmentLabels()
  const apply = useApply()
  const [form, setForm] = useState<ApplyForm>(emptyForm)
  const [file, setFile] = useState<File | null>(null)
  const [fileError, setFileError] = useState<string | undefined>()
  const [touched, setTouched] = useState(false)
  const [done, setDone] = useState(false)
  const [message, setMessage] = useState<string | undefined>()

  const update = (key: keyof ApplyForm) => (value: string) => setForm((current) => ({ ...current, [key]: value }))

  const name = form.name.trim()
  const position = form.position.trim()
  const errors: ApplyFormErrors = {
    name: !name ? t('rc.apply.errName') : name.length > applicantNameMax ? t('rc.apply.errLong') : undefined,
    email: !isEmail(form.email.trim()) ? t('rc.apply.errEmail') : undefined,
    position: !position ? t('rc.apply.errPosition') : position.length > appliedPositionMax ? t('rc.apply.errLong') : undefined,
    cv: !file ? t('rc.apply.errCv') : undefined,
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setTouched(true)
    if (errors.name || errors.email || errors.position || errors.cv || fileError || !file) return
    setMessage(undefined)
    apply.mutate(
      {
        applicant_name: name,
        email: form.email.trim(),
        phone_number: form.phone.trim() || undefined,
        applied_position: position,
        cv_file: file,
      },
      {
        onSuccess: () => setDone(true),
        onError: (error) => {
          const failure = toApiError(error)
          setMessage(failure.status === 429 ? t('rc.apply.tooMany') : `${t('rc.apply.failed')}: ${failure.message}`)
        },
      },
    )
  }

  const reset = () => {
    setForm(emptyForm)
    setFile(null)
    setFileError(undefined)
    setTouched(false)
    setMessage(undefined)
    setDone(false)
  }

  return (
    <div className="min-h-dvh bg-canvas">
      <header className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-5 sm:px-6">
        <Logo to="/careers" />
        <div className="flex items-center gap-3">
          <LanguageSwitch />
          <Link to="/login" className="hidden text-sm font-medium text-brand-700 hover:underline sm:inline">
            {t('rc.careers.signIn')}
          </Link>
        </div>
      </header>
      <main className="mx-auto flex max-w-5xl flex-col gap-8 px-4 pb-16 sm:px-6">
        <HeroBanner title={t('rc.careers.title')} summary={t('rc.careers.desc')} />
        <section aria-labelledby="apply-title" className="mx-auto w-full max-w-2xl rounded-surface border border-ink-200/80 bg-white p-6 shadow-card">
          {done ? (
            <div className="flex flex-col items-center py-6 text-center">
              <span className="grid size-14 place-items-center rounded-full bg-success-bg text-success">
                <CheckCircle2 className="size-7" strokeWidth={1.5} />
              </span>
              <h2 className="mt-4 text-lg font-semibold text-ink-900">{t('rc.apply.doneTitle')}</h2>
              <p className="mt-1 text-sm text-ink-600">{t('rc.apply.doneDesc')}</p>
              <Button className="mt-6" onClick={reset}>
                {t('rc.apply.another')}
              </Button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="flex flex-col gap-4">
              <div>
                <h2 id="apply-title" className="text-lg font-semibold text-ink-900">
                  {t('rc.careers.formTitle')}
                </h2>
                <p className="mt-1 text-sm text-ink-600">{t('rc.careers.limits')}</p>
              </div>
              <Field label={t('rc.apply.position')} error={touched ? errors.position : undefined}>
                <SuggestInput
                  value={form.position}
                  onChange={update('position')}
                  suggestions={jobs}
                  otherLabel={t('rc.apply.other')}
                  placeholder={t('rc.apply.positionPlaceholder')}
                  hint={t('rc.apply.positionHint')}
                  maxLength={appliedPositionMax}
                />
              </Field>
              <Field label={t('rc.apply.name')} error={touched ? errors.name : undefined}>
                <Input value={form.name} onChange={(event) => update('name')(event.target.value)} autoComplete="name" maxLength={applicantNameMax} />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={t('rc.apply.email')} error={touched ? errors.email : undefined}>
                  <Input type="email" dir="ltr" className="text-start" value={form.email} onChange={(event) => update('email')(event.target.value)} autoComplete="email" />
                </Field>
                <Field label={t('rc.apply.phone')} optional>
                  <Input type="tel" dir="ltr" className="text-start" maxLength={applicantPhoneMax} value={form.phone} onChange={(event) => update('phone')(event.target.value)} autoComplete="tel" />
                </Field>
              </div>
              <Field label={t('rc.apply.cv')} error={touched && !fileError ? errors.cv : undefined}>
                <FileDrop file={file} onChange={setFile} error={fileError} onError={setFileError} />
              </Field>
              {message && (
                <p role="alert" className="rounded-lg bg-danger-bg px-3 py-2 text-sm text-danger">
                  {message}
                </p>
              )}
              <div className="flex justify-end">
                <Button type="submit" loading={apply.isPending}>
                  {t('rc.apply.submit')}
                </Button>
              </div>
            </form>
          )}
        </section>
      </main>
    </div>
  )
}

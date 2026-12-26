import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Avatar, Badge, Button, DescriptionList, ErrorState, Field, Input, Notice, Panel, SkeletonBlock, useToast } from '@/components/ui'
import { PageHeader } from '@/components/layout'
import { useEmployeeCard } from '@/components/shared'
import { useI18n, type TKey } from '@/i18n'
import { toApiError } from '@/lib/http'
import { dictionary } from '../i18n'
import { useProfile, useUpdateProfile } from '../hooks'
import { phonePattern, type ProfileErrors, type ProfileForm, type UpdateProfileRequest, type User } from '../types'

function ProfileView({ user }: { user: User }) {
  const { t } = useI18n(dictionary)
  const toast = useToast()
  const update = useUpdateProfile()
  const card = useEmployeeCard(user.user_id)
  const [form, setForm] = useState<ProfileForm>({
    firstName: user.first_name,
    lastName: user.last_name,
    phone: user.phone_number ?? '',
    image: user.profile_image ?? '',
  })
  const [errors, setErrors] = useState<ProfileErrors>({})
  const [serverMessages, setServerMessages] = useState<string[]>([])

  const set = (key: keyof ProfileForm) => (event: ChangeEvent<HTMLInputElement>) =>
    setForm((current) => ({ ...current, [key]: event.target.value }))

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const first = form.firstName.trim()
    const last = form.lastName.trim()
    const phone = form.phone.trim()
    const image = form.image.trim()
    const found: ProfileErrors = {}
    if (first.length < 2 || first.length > 100) found.firstName = t('account.profile.nameLength')
    if (last.length < 2 || last.length > 100) found.lastName = t('account.profile.nameLength')
    if (phone !== (user.phone_number ?? '') && !phonePattern.test(phone)) found.phone = t('account.profile.phoneInvalid')
    if (image.length > 255) found.image = t('account.profile.imageLength')
    setErrors(found)
    setServerMessages([])
    if (Object.keys(found).length > 0) return
    const body: UpdateProfileRequest = { first_name: first, last_name: last }
    if (phone !== (user.phone_number ?? '')) body.phone_number = phone
    if (image && image !== (user.profile_image ?? '')) body.profile_image = image
    update.mutate(body, {
      onSuccess: () => toast.success(t('account.profile.saved'), t('account.profile.savedDesc')),
      onError: (error) => setServerMessages(toApiError(error).messages),
    })
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
      <Panel>
        <div className="flex flex-col items-center text-center">
          <Avatar src={user.profile_image} firstName={user.first_name} size="xl" />
          <h2 className="mt-4 text-lg font-semibold text-ink-900">{`${user.first_name} ${user.last_name}`}</h2>
          {card.data?.position && <p className="text-base text-ink-600">{card.data.position}</p>}
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <Badge tone="brand">{t(`role.${user.role}` as TKey)}</Badge>
            {card.data?.department && <Badge>{card.data.department}</Badge>}
          </div>
        </div>
        <div className="mt-5 border-t border-ink-100 pt-4">
          <DescriptionList
            columns={1}
            items={[
              { label: t('k.email'), value: <span dir="ltr">{user.email}</span> },
              { label: t('k.manager'), value: card.data?.managerName ?? t('k.none') },
            ]}
          />
        </div>
      </Panel>
      <form onSubmit={submit} noValidate>
        <Panel title={t('account.profile.contact')}>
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
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t('account.profile.first')} error={errors.firstName}>
              <Input value={form.firstName} onChange={set('firstName')} autoComplete="given-name" />
            </Field>
            <Field label={t('account.profile.last')} error={errors.lastName}>
              <Input value={form.lastName} onChange={set('lastName')} autoComplete="family-name" />
            </Field>
            <Field label={t('k.phone')} optional error={errors.phone}>
              <Input type="tel" dir="ltr" value={form.phone} onChange={set('phone')} autoComplete="tel" />
            </Field>
            <Field label={t('account.profile.image')} optional error={errors.image}>
              <Input dir="ltr" value={form.image} onChange={set('image')} placeholder="https://" />
            </Field>
          </div>
          <div className="mt-6 flex justify-end">
            <Button type="submit" loading={update.isPending}>
              {t('act.save')}
            </Button>
          </div>
        </Panel>
      </form>
    </div>
  )
}

export function ProfilePage() {
  const { t } = useI18n(dictionary)
  const profile = useProfile()
  return (
    <div>
      <PageHeader title={t('account.profile.title')} />
      {profile.isError ? (
        <ErrorState onRetry={() => void profile.refetch()} />
      ) : profile.data ? (
        <ProfileView user={profile.data} />
      ) : (
        <Panel>
          <SkeletonBlock />
        </Panel>
      )}
    </div>
  )
}
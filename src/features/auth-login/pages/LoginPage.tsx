import { useState, type FormEvent, type KeyboardEvent } from 'react'
import { LogIn, Mail, TriangleAlert } from 'lucide-react'
import { Button, Field, Input, Notice } from '@/components/ui'
import { useAuth } from '@/app/auth'
import { useI18n, type TKey } from '@/i18n'
import { env } from '@/lib/env'
import { toApiError } from '@/lib/http'
import { demoAccounts } from '@/mocks/accounts'
import { isAppRole, type LoginRequest } from '@/types/auth'
import { dictionary } from '../i18n'
import { AuthLayout } from '../components/AuthLayout'
import { PasswordInput } from '../components/PasswordInput'

type LoginError = { kind: 'invalid' } | { kind: 'throttled' } | { kind: 'server'; messages: string[] }

const isEmail = (value: string) => /^\S+@\S+\.\S+$/.test(value)

export function LoginPage() {
  const { t } = useI18n(dictionary)
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [caps, setCaps] = useState(false)
  const [pending, setPending] = useState(false)
  const [touched, setTouched] = useState(false)
  const [error, setError] = useState<LoginError | null>(null)

  const emailError = touched && !isEmail(email) ? t('login.errEmail') : undefined
  const passwordError = touched && password.length === 0 ? t('login.errPassword') : undefined

  async function signIn(credentials: LoginRequest) {
    setPending(true)
    setError(null)
    try {
      await login(credentials)
    } catch (cause) {
      const failure = toApiError(cause)
      if (failure.status === 401) setError({ kind: 'invalid' })
      else if (failure.status === 429) setError({ kind: 'throttled' })
      else setError({ kind: 'server', messages: failure.messages })
    } finally {
      setPending(false)
    }
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setTouched(true)
    if (!isEmail(email) || password.length === 0) return
    void signIn({ email: email.trim(), password })
  }

  const keys = (event: KeyboardEvent<HTMLElement>) => setCaps(event.getModifierState('CapsLock'))

  return (
    <AuthLayout>
      <h1 className="text-2xl font-semibold text-ink-900">{t('login.welcome')}</h1>

      <div className="mt-6 flex flex-col gap-3" aria-live="polite">
        {error?.kind === 'invalid' && (
          <Notice tone="danger" title={t('login.invalidTitle')}>
            {t('login.invalidMsg')}
          </Notice>
        )}
        {error?.kind === 'throttled' && (
          <Notice tone="warning" title={t('login.throttledTitle')}>
            {t('login.throttledMsg')}
          </Notice>
        )}
        {error?.kind === 'server' && (
          <Notice tone="danger">
            <ul>
              {error.messages.map((message) => (
                <li key={message}>{message}</li>
              ))}
            </ul>
          </Notice>
        )}
      </div>

      <form onSubmit={submit} noValidate className="mt-6 flex flex-col gap-4">
        <Field label={t('auth.email')} error={emailError}>
          <Input
            type="email"
            autoComplete="username"
            dir="ltr"
            className="text-start"
            leading={<Mail className="size-4" strokeWidth={1.75} />}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="name@company.com"
          />
        </Field>
        <Field
          label={t('auth.password')}
          error={passwordError}
          hint={
            caps ? (
              <span className="flex items-center gap-1.5 text-warning">
                <TriangleAlert className="size-4" strokeWidth={1.75} />
                {t('login.caps')}
              </span>
            ) : undefined
          }
        >
          <PasswordInput
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            onKeyDown={keys}
            onKeyUp={keys}
            onBlur={() => setCaps(false)}
          />
        </Field>
        <Button type="submit" size="lg" icon={LogIn} loading={pending} className="w-full">
          {t('auth.signIn')}
        </Button>
      </form>

      {env.useMock && (
        <div className="mt-10 rounded-xl border-2 border-dashed border-warning/40 bg-warning-bg/40 p-4">
          <p className="text-sm font-semibold text-ink-800">{t('auth.demo')}</p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {demoAccounts
              .filter((account) => isAppRole(account.role))
              .map((account) => (
                <Button
                  key={account.email}
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={pending}
                  onClick={() => void signIn({ email: account.email, password: account.password })}
                >
                  {t(`role.${account.role}` as TKey)}
                </Button>
              ))}
          </div>
        </div>
      )}
    </AuthLayout>
  )
}

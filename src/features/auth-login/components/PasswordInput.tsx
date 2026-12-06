import { useState, type InputHTMLAttributes } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { cn } from '@/lib/cn'
import { useI18n } from '@/i18n'
import { Input } from '@/components/ui'
import { dictionary } from '../i18n'

interface PasswordInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  invalid?: boolean
}

export function PasswordInput({ className, ...rest }: PasswordInputProps) {
  const { t } = useI18n(dictionary)
  const [show, setShow] = useState(false)
  return (
    <div dir="ltr">
      <Input
        {...rest}
        type={show ? 'text' : 'password'}
        className={cn('font-mono tracking-wider', className)}
        trailing={
          <button
            type="button"
            onClick={() => setShow((value) => !value)}
            className="grid size-7 place-items-center rounded text-ink-500 hover:text-ink-800"
            aria-label={show ? t('login.hidePassword') : t('login.showPassword')}
            aria-pressed={show}
          >
            {show ? <EyeOff className="size-4" strokeWidth={1.75} /> : <Eye className="size-4" strokeWidth={1.75} />}
          </button>
        }
      />
    </div>
  )
}

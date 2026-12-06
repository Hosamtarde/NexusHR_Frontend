import type { InputHTMLAttributes } from 'react'
import { Mail } from 'lucide-react'
import { Input } from '@/components/ui'

interface EmailInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  invalid?: boolean
}

export function EmailInput(props: EmailInputProps) {
  return (
    <div dir="ltr">
      <Input {...props} type="email" leading={<Mail className="size-4" strokeWidth={1.75} />} />
    </div>
  )
}

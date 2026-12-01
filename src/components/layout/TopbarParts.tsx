import { forwardRef, type ButtonHTMLAttributes, type ComponentType } from 'react'
import { cn } from '@/lib/cn'
import { useI18n, type Lang } from '@/i18n'

type IconType = ComponentType<{ className?: string; strokeWidth?: number }>

interface TileButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: IconType
  label: string
}

export const tileClass =
  'relative grid size-10 place-items-center rounded-xl border border-ink-200/80 bg-white text-ink-600 shadow-sm transition-[color,background-color,border-color,transform] duration-150 hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700 active:scale-95 active:bg-brand-100'

export const TileButton = forwardRef<HTMLButtonElement, TileButtonProps>(function TileButton({ icon: Icon, label, className, children, ...rest }, ref) {
  return (
    <button ref={ref} type="button" aria-label={label} title={label} className={cn(tileClass, className)} {...rest}>
      <Icon className="size-5" strokeWidth={1.75} aria-hidden />
      {children}
    </button>
  )
})

export function LanguageSwitch({ className }: { className?: string }) {
  const { lang, setLang, t } = useI18n()
  const options: { value: Lang; label: string }[] = [
    { value: 'ar', label: 'ع' },
    { value: 'en', label: 'EN' },
  ]
  return (
    <div role="radiogroup" aria-label={t('top.language')} className={cn('flex h-10 items-center rounded-xl border border-ink-200/80 bg-white p-1 shadow-sm', className)}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={lang === option.value}
          onClick={() => setLang(option.value)}
          className={cn(
            'h-8 min-w-9 rounded-lg px-2 text-sm font-semibold transition-colors duration-150',
            lang === option.value ? 'bg-brand-600 text-white shadow-sm' : 'text-ink-600 hover:bg-brand-50 hover:text-brand-700',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

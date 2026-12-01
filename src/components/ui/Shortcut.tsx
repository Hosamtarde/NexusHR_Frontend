import type { ComponentType } from 'react'
import { Link } from 'react-router'

type IconType = ComponentType<{ className?: string; strokeWidth?: number }>

interface ShortcutProps {
  icon: IconType
  label: string
  description?: string
  to: string
}

export function Shortcut({ icon: Icon, label, description, to }: ShortcutProps) {
  return (
    <Link
      to={to}
      className="group flex items-center gap-3 rounded-surface border border-ink-200 bg-white px-3.5 py-3 transition-colors hover:border-brand-300 hover:bg-brand-50/40"
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-control bg-brand-50 text-brand-700 group-hover:bg-brand-100">
        <Icon className="size-[18px]" strokeWidth={1.75} />
      </span>
      <span className="min-w-0">
        <span className="block font-medium text-ink-900">{label}</span>
        {description && <span className="block truncate text-sm text-ink-500">{description}</span>}
      </span>
    </Link>
  )
}

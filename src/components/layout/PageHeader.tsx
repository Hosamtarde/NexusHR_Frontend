import type { ReactNode } from 'react'
import { useLocation } from 'react-router'
import { useI18n, type TKey } from '@/i18n'
import { useAuth } from '@/app/auth'
import { locate, tabsFor } from '@/app/nav'
import { SectionTabs } from './SectionTabs'

interface PageHeaderProps {
  title: string
  description?: ReactNode
  actions?: ReactNode
  meta?: ReactNode
}

export function PageHeader({ title, description, actions, meta }: PageHeaderProps) {
  const { t } = useI18n()
  const { role } = useAuth()
  const { pathname } = useLocation()
  const located = role ? locate(role, pathname) : null
  const named = role && located?.tab?.to === pathname && tabsFor(located.item, role).length >= 2
  return (
    <div className="mb-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">{named && located ? t(located.item.label as TKey) : title}</h1>
          {description && <p className="mt-1.5 max-w-2xl text-base text-ink-600">{description}</p>}
          {meta && <div className="mt-3 flex flex-wrap items-center gap-2">{meta}</div>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      <SectionTabs className="mt-5" />
    </div>
  )
}

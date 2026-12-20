import { GitBranch } from 'lucide-react'
import { PersonAvatar, PersonHover } from '@/components/shared'
import { useI18n } from '@/i18n'
import { cn } from '@/lib/cn'
import { dictionary } from '../i18n'
import type { OrgNode } from '../types'

interface OrgNodeBoxProps {
  node: OrgNode
  to: string
  isMe: boolean
  onPath: boolean
  highlight: boolean
  atLimit: boolean
  onOpen: (userId: number) => void
}

export function OrgNodeBox({ node, to, isMe, onPath, highlight, atLimit, onOpen }: OrgNodeBoxProps) {
  const { t } = useI18n(dictionary)
  return (
    <div
      data-me={isMe ? 'true' : undefined}
      aria-current={isMe ? 'true' : undefined}
      className={cn(
        'relative flex w-64 flex-col gap-2.5 rounded-surface border p-4 shadow-md',
        isMe
          ? 'border-2 border-brand-600 bg-brand-50 ring-4 ring-brand-100'
          : onPath
            ? 'border-ink-300 border-s-4 border-s-brand-500 bg-white'
            : highlight
              ? 'border-brand-400 bg-white ring-3 ring-brand-100'
              : 'border-ink-300 bg-white',
      )}
    >
      {isMe && (
        <span className="absolute -top-3 end-4 rounded-full bg-brand-600 px-2.5 py-0.5 text-xs font-semibold text-white shadow-sm">
          {t('oc.you')}
        </span>
      )}
      <PersonHover userId={node.user_id} to={to} label={node.name} className="group flex min-w-0 items-center gap-3">
        <PersonAvatar firstName={node.name.split(' ')[0]} size="md" />
        <span className="min-w-0 text-start">
          <span className="block truncate px-1 text-[15px] font-semibold text-ink-900 group-hover:text-brand-700 group-hover:underline">
            {node.name}
          </span>
          {node.position && <span className="block truncate px-1 text-xs text-ink-500">{node.position}</span>}
        </span>
      </PersonHover>
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="truncate px-1 text-ink-500">{node.department_name ?? '—'}</span>
        {node.directReports > 0 && (
          <span className="tabular shrink-0 rounded-full bg-brand-50 px-2 py-0.5 font-semibold text-brand-700">
            {t('oc.reports', { n: node.directReports })}
          </span>
        )}
      </div>
      {atLimit && node.directReports > 0 && (
        <button
          type="button"
          onPointerDown={(event) => event.stopPropagation()}
          onClick={() => onOpen(node.user_id)}
          className="inline-flex items-center justify-center gap-1.5 rounded-control border border-ink-200 px-2 py-1 text-xs font-medium text-brand-700 hover:bg-brand-50"
        >
          <GitBranch className="size-3.5" strokeWidth={1.75} />
          {t('oc.openBranch')}
        </button>
      )}
    </div>
  )
}

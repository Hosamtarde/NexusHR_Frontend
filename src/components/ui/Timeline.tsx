import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { toneDot, type Tone } from '@/lib/tones'

interface TimelineItem {
  title: ReactNode
  time?: ReactNode
  description?: ReactNode
  tone?: Tone
  current?: boolean
}

export function Timeline({ items }: { items: TimelineItem[] }) {
  return (
    <ol className="relative">
      {items.map((item, index) => (
        <li key={index} className="relative flex gap-3 pb-5 last:pb-0">
          {index < items.length - 1 && <span className="absolute top-4 start-[5px] h-full w-px bg-ink-200" aria-hidden />}
          <span
            className={cn(
              'relative mt-1.5 size-[11px] shrink-0 rounded-full ring-4 ring-white',
              item.current ? 'bg-brand-600' : toneDot(item.tone ?? 'neutral'),
            )}
            aria-hidden
          />
          <div className="min-w-0">
            <p className="font-medium text-ink-900">{item.title}</p>
            {item.time && <p className="text-sm text-ink-500">{item.time}</p>}
            {item.description && <p className="mt-1 text-base text-ink-700">{item.description}</p>}
          </div>
        </li>
      ))}
    </ol>
  )
}

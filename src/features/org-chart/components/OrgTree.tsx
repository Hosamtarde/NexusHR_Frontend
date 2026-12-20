import { cn } from '@/lib/cn'
import { orgDepth, type OrgNode } from '../types'
import { OrgNodeBox } from './OrgNodeBox'

export interface OrgMarks {
  meId: number | null
  ancestors: ReadonlySet<number>
}

interface OrgTreeProps {
  node: OrgNode
  depth: number
  marks: OrgMarks
  linkTo: (userId: number) => string
  onOpen: (userId: number) => void
}

const line = (on: boolean) => (on ? 'bg-brand-400' : 'bg-ink-300')

export function OrgTree({ node, depth, marks, linkTo, onOpen }: OrgTreeProps) {
  const kids = node.children
  const onPathIndex = kids.findIndex((kid) => kid.user_id === marks.meId || marks.ancestors.has(kid.user_id))
  const center = (kids.length - 1) / 2
  const lowerOn = (index: number) =>
    onPathIndex >= 0 &&
    ((onPathIndex > center && index > center && index <= onPathIndex) ||
      (onPathIndex < center && index <= center && index > onPathIndex))
  const higherOn = (index: number) =>
    onPathIndex >= 0 &&
    ((onPathIndex > center && index >= center && index < onPathIndex) ||
      (onPathIndex < center && index < center && index >= onPathIndex))

  return (
    <div className="flex flex-col items-center">
      <OrgNodeBox
        node={node}
        to={linkTo(node.user_id)}
        isMe={node.user_id === marks.meId}
        onPath={marks.ancestors.has(node.user_id)}
        highlight={depth === 0}
        atLimit={depth === orgDepth}
        onOpen={onOpen}
      />
      {kids.length > 0 && (
        <>
          <span className={cn('h-6 w-px', line(onPathIndex >= 0))} aria-hidden />
          <div className="flex items-start">
            {kids.map((kid, index) => (
              <div key={kid.user_id} className="relative flex flex-col items-center px-2 pt-6">
                <span className={cn('absolute top-0 start-1/2 h-6 w-px', line(index === onPathIndex))} aria-hidden />
                {kids.length > 1 && index > 0 && (
                  <span className={cn('absolute top-0 h-px start-0 end-1/2', line(lowerOn(index)))} aria-hidden />
                )}
                {kids.length > 1 && index < kids.length - 1 && (
                  <span className={cn('absolute top-0 h-px start-1/2 end-0', line(higherOn(index)))} aria-hidden />
                )}
                <OrgTree node={kid} depth={depth + 1} marks={marks} linkTo={linkTo} onOpen={onOpen} />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

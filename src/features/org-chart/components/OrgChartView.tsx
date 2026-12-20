import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { LocateFixed, Minus, Network, Plus, RotateCcw } from 'lucide-react'
import { Button, EmptyState, ErrorState, IconButton, Panel, SkeletonRows, useToast } from '@/components/ui'
import { useI18n } from '@/i18n'
import { useOrgBranch, useOrgCircle, useOrgTree } from '../hooks'
import { dictionary } from '../i18n'
import { orgDepth } from '../types'
import { OrgTree, type OrgMarks } from './OrgTree'

interface OrgChartViewProps {
  branchId: number | null
  onOpen: (userId: number | null) => void
  auto: boolean
}

interface DragState {
  x: number
  y: number
  left: number
  top: number
}

const clamp = (value: number) => Math.min(1.6, Math.max(0.5, Math.round(value * 10) / 10))

export function OrgChartView({ branchId, onOpen, auto }: OrgChartViewProps) {
  const { t } = useI18n(dictionary)
  const toast = useToast()
  const tree = useOrgTree()
  const branch = useOrgBranch(branchId)
  const circle = useOrgCircle()
  const query = branchId === null ? tree : branch
  const data = query.data
  const me = circle.data
  const [zoom, setZoom] = useState(1)
  const [focus, setFocus] = useState(0)
  const wantFocus = useRef(false)
  const autoDone = useRef(false)
  const box = useRef<HTMLDivElement>(null)
  const drag = useRef<DragState | null>(null)

  const path = me ? [...me.chain.map((person) => person.user_id), me.self.user_id] : []
  const rootUserId = data?.user_id
  const rootIndex = rootUserId === undefined ? -1 : path.indexOf(rootUserId)
  const visible = rootIndex >= 0 && path.length - 1 - rootIndex <= orgDepth
  const anchor = path.length - 1 <= orgDepth ? null : (path[path.length - 1 - orgDepth] ?? null)
  const marks: OrgMarks = {
    meId: me ? me.self.user_id : null,
    ancestors: new Set(me ? me.chain.map((person) => person.user_id) : []),
  }
  const hrLink = me?.self.role === 'hr_admin'
  const linkTo = (userId: number) => (hrLink ? `/employees/${userId}` : `/org-chart/${userId}`)

  useLayoutEffect(() => {
    const node = box.current
    if (node) node.scrollLeft = (node.scrollWidth - node.clientWidth) / 2
  }, [rootUserId, query.isPending])

  useEffect(() => {
    if (!wantFocus.current || query.isPending || !me) return
    const frame = window.requestAnimationFrame(() => {
      wantFocus.current = false
      const node = box.current
      const mark = node?.querySelector<HTMLElement>('[data-me]')
      if (!node || !mark) return
      const a = node.getBoundingClientRect()
      const b = mark.getBoundingClientRect()
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      node.scrollTo({
        left: node.scrollLeft + (b.left + b.width / 2) - (a.left + a.width / 2),
        top: node.scrollTop + (b.top + b.height / 2) - (a.top + a.height / 2),
        behavior: calm ? 'auto' : 'smooth',
      })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [focus, data, me, query.isPending])

  useEffect(() => {
    if (!auto || autoDone.current || !data || !me) return
    autoDone.current = true
    if (!visible) onOpen(anchor)
    wantFocus.current = true
    setFocus((value) => value + 1)
  }, [auto, data, me, visible, anchor, onOpen])

  const findMe = () => {
    if (!me) {
      toast.error(t('oc.notInChart'))
      return
    }
    setZoom(1)
    if (!visible) onOpen(anchor)
    wantFocus.current = true
    setFocus((value) => value + 1)
  }

  const down = (event: PointerEvent<HTMLDivElement>) => {
    const node = box.current
    if (!node) return
    drag.current = { x: event.clientX, y: event.clientY, left: node.scrollLeft, top: node.scrollTop }
    node.setPointerCapture(event.pointerId)
  }

  const move = (event: PointerEvent<HTMLDivElement>) => {
    const node = box.current
    const start = drag.current
    if (!start || !node) return
    node.scrollLeft = start.left - (event.clientX - start.x)
    node.scrollTop = start.top - (event.clientY - start.y)
  }

  const up = () => {
    drag.current = null
  }

  return (
    <Panel flush>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-100 px-4 py-3">
        <div className="flex flex-wrap items-center gap-2 text-sm text-ink-600">
          <Button size="sm" variant="secondary" icon={LocateFixed} onClick={findMe}>
            {t('oc.myPlace')}
          </Button>
          {branchId !== null && (
            <Button size="sm" variant="secondary" onClick={() => onOpen(null)}>
              {t('oc.fromTop')}
            </Button>
          )}
          <span>{t('oc.panHint')}</span>
        </div>
        <div className="flex items-center gap-1">
          <IconButton icon={Minus} label={t('oc.zoomOut')} size="sm" onClick={() => setZoom((value) => clamp(value - 0.1))} />
          <span className="tabular w-12 text-center text-sm text-ink-700">{Math.round(zoom * 100)}%</span>
          <IconButton icon={Plus} label={t('oc.zoomIn')} size="sm" onClick={() => setZoom((value) => clamp(value + 0.1))} />
          <IconButton icon={RotateCcw} label={t('oc.zoomReset')} size="sm" onClick={() => setZoom(1)} />
        </div>
      </div>
      {query.isPending ? (
        <div className="p-5">
          <SkeletonRows rows={6} />
        </div>
      ) : query.isError ? (
        <ErrorState onRetry={() => void query.refetch()} />
      ) : !data ? (
        <EmptyState icon={Network} title={t('k.noResults')} />
      ) : (
        <div
          ref={box}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          className="scrollbar-thin h-[min(72vh,760px)] min-h-[520px] cursor-grab touch-none overflow-auto bg-ink-100 active:cursor-grabbing"
          dir="ltr"
        >
          <div className="inline-block min-w-full px-[35vw] pt-10 pb-[45vh]" style={{ zoom }}>
            <div className="flex justify-center" dir={document.documentElement.dir}>
              <OrgTree node={data} depth={0} marks={marks} linkTo={linkTo} onOpen={onOpen} />
            </div>
          </div>
        </div>
      )}
    </Panel>
  )
}

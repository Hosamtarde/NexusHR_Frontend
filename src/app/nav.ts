import { LayoutDashboard } from 'lucide-react'
import type { AppRole } from '@/types/auth'
import { canAccess } from './access'
import type { NavCommand, NavGroupId, NavItem, NavTab } from './feature'
import { navCommands, navItems } from './registry'

export interface NavGroup {
  id: NavGroupId
  label: string
  items: NavItem[]
}

export interface Located {
  item: NavItem
  tab: NavTab | null
}

const groupOrder: NavGroupId[] = ['general', 'work', 'communication', 'insights', 'admin']

const home: NavItem = { id: 'home', label: 'nav.dashboard', icon: LayoutDashboard, to: '/', paths: ['/'], group: 'general', order: -1 }

const allowed = (role: AppRole, roles: readonly string[] | undefined, to: string) => (!roles || roles.includes(role)) && canAccess(role, to)

export function itemsFor(role: AppRole) {
  return [home, ...navItems].filter((item) => allowed(role, item.roles, item.to))
}

export function navFor(role: AppRole): NavGroup[] {
  const visible = itemsFor(role).filter((item) => item.sidebar !== false)
  return groupOrder
    .map((id) => ({
      id,
      label: `group.${id}`,
      items: visible.filter((item) => (item.group ?? 'general') === id).sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    }))
    .filter((group) => group.items.length > 0)
}

export const tabsFor = (item: NavItem, role: AppRole) => (item.tabs ?? []).filter((tab) => allowed(role, tab.roles, tab.to))

export const commandsFor = (role: AppRole): NavCommand[] => navCommands.filter((command) => allowed(role, command.roles, command.to))

const matches = (pathname: string, base: string) => (base === '/' ? pathname === '/' : pathname === base || pathname.startsWith(`${base}/`))

export function locate(role: AppRole, pathname: string): Located | null {
  let best: Located | null = null
  let bestScore = 0
  for (const item of itemsFor(role)) {
    const tabs = tabsFor(item, role)
    const bases = [item.to, ...(item.paths ?? []), ...tabs.map((tab) => tab.to)]
    for (const base of bases) {
      const score = base.length + 1 + (pathname === base ? 1000 : 0)
      if (matches(pathname, base) && score > bestScore) {
        bestScore = score
        const tab = tabs.filter((candidate) => matches(pathname, candidate.to)).sort((a, b) => b.to.length - a.to.length)[0] ?? null
        best = { item, tab }
      }
    }
  }
  return best
}

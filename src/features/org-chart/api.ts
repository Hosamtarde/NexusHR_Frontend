import { http } from '@/lib/http'
import type { Paginated } from '@/types/common'
import type {
  ChangeManagerBody,
  ManagerChange,
  OrgCircle,
  OrgCircleRecord,
  OrgList,
  OrgListQuery,
  OrgListRecord,
  OrgListRow,
  OrgNode,
  OrgNodeRecord,
  OrgPerson,
  OrgPersonRecord,
} from './types'

const toPerson = (record: OrgPersonRecord): OrgPerson => ({
  user_id: record.userId,
  name: record.fullName,
  role: record.role,
  position: record.position,
  department_name: record.departmentName,
})

const toNode = (record: OrgNodeRecord): OrgNode => ({
  ...toPerson(record),
  directReports: record.directReportsCount,
  children: record.children.map(toNode),
})

const toRow = (record: OrgListRecord): OrgListRow => ({
  ...toPerson(record),
  reports_to: record.managerId,
  manager_name: record.managerName,
  direct_reports: record.directReportsCount,
})

const toCircle = (record: OrgCircleRecord): OrgCircle => ({
  self: toPerson(record.self),
  manager: record.manager && toPerson(record.manager),
  peers: record.peers.map(toPerson),
  directReports: record.directReports.map(toPerson),
  chain: record.chain
    .slice()
    .sort((a, b) => b.depth - a.depth)
    .map(toPerson),
})

async function list(params: OrgListQuery): Promise<OrgList> {
  const page = await http.get<Paginated<OrgListRecord>>('/org-chart/list', { ...params })
  return { ...page, data: page.data.map(toRow) }
}

export const orgChartApi = {
  tree: async () => toNode(await http.get<OrgNodeRecord>('/org-chart')),
  me: async () => toCircle(await http.get<OrgCircleRecord>('/org-chart/me')),
  list,
  branch: async (userId: number) => toNode(await http.get<OrgNodeRecord>(`/org-chart/${userId}`)),
  changeManager: (userId: number, body: ChangeManagerBody) =>
    http.put<ManagerChange>(`/org-chart/${userId}/manager`, body),
}

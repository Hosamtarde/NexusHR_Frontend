import { http } from '@/lib/http'
import type { ChangeManagerBody, OrgCircle, OrgList, OrgListQuery, OrgNode } from './types'

export const orgChartApi = {
  tree: () => http.get<OrgNode>('/org-chart'),
  me: () => http.get<OrgCircle>('/org-chart/me'),
  list: (params: OrgListQuery) => http.get<OrgList>('/org-chart/list', { ...params }),
  branch: (userId: number) => http.get<OrgNode>(`/org-chart/${userId}`),
  changeManager: (userId: number, body: ChangeManagerBody) =>
    http.put<unknown>(`/org-chart/${userId}/manager`, body),
}

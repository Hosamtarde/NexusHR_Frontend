import { client, http, toApiError } from '@/lib/http'
import type { PageParams, Paginated } from '@/types/common'
import type { Application, ApplyBody, ScheduleInterviewBody, UpdateApplicationStatusBody } from './types'

async function apply(body: ApplyBody): Promise<void> {
  const form = new FormData()
  form.append('applicant_name', body.applicant_name)
  form.append('email', body.email)
  if (body.phone_number) form.append('phone_number', body.phone_number)
  form.append('applied_position', body.applied_position)
  form.append('cv_file', body.cv_file)
  try {
    await client.post('/recruitment/apply', form, { headers: { 'Content-Type': 'multipart/form-data' } })
  } catch (error) {
    throw toApiError(error)
  }
}

export const recruitmentApi = {
  apply,
  list: (params: PageParams) => http.get<Paginated<Application>>('/recruitment', params),
  get: (id: number) => http.get<Application>(`/recruitment/${id}`),
  cv: (id: number) => http.blob(`/recruitment/${id}/cv`),
  setStatus: (id: number, body: UpdateApplicationStatusBody) => http.put<Application>(`/recruitment/${id}/status`, body),
  schedule: (id: number, body: ScheduleInterviewBody) => http.put<Application>(`/recruitment/${id}/interview`, body),
  remove: (id: number) => http.delete<void>(`/recruitment/${id}`),
}

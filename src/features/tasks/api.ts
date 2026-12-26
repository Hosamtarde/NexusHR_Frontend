import { http } from '@/lib/http'
import type {
  CreateTaskBody,
  Task,
  TaskAssignment,
  TasksList,
  TasksQuery,
  UpdateCompletionBody,
  UpdateStatusBody,
  UpdateTaskBody,
} from './types'

export const tasksApi = {
  list: (params: TasksQuery) => http.get<TasksList>('/tasks', params),
  get: (id: number) => http.get<Task>(`/tasks/${id}`),
  create: (body: CreateTaskBody) => http.post<Task>('/tasks', body),
  update: (id: number, body: UpdateTaskBody) => http.put<Task>(`/tasks/${id}`, body),
  setStatus: (id: number, body: UpdateStatusBody) => http.put<Task>(`/tasks/${id}/status`, body),
  setCompletion: (id: number, body: UpdateCompletionBody) => http.put<TaskAssignment>(`/tasks/${id}/completion`, body),
  remove: (id: number) => http.delete<unknown>(`/tasks/${id}`),
}

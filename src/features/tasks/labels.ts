import { useI18n } from '@/i18n'
import type { Label } from '@/lib/tones'
import { dictionary } from './i18n'
import type { TaskPriority, TaskStatus } from './types'
import { priorityKeys, priorityTones, statusKeys, statusTones } from './utils'

export function useTaskLabels() {
  const { t } = useI18n(dictionary)

  const statusText = (status: TaskStatus) => t(statusKeys[status])

  const priorityText = (priority: TaskPriority) => t(priorityKeys[priority])

  const statusLabel = (status: TaskStatus): Label => ({ label: statusText(status), tone: statusTones[status] })

  const priorityLabel = (priority: TaskPriority): Label => ({ label: priorityText(priority), tone: priorityTones[priority] })

  return { statusText, priorityText, statusLabel, priorityLabel }
}

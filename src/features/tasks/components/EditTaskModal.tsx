import { useState } from 'react'
import { Button, Field, Input, Modal, Select, Textarea, useToast } from '@/components/ui'
import { useI18n } from '@/i18n'
import { useUpdateTask } from '../hooks'
import { dictionary } from '../i18n'
import { useTaskLabels } from '../labels'
import { taskPriorities, taskTitleMax, type Task, type TaskPriority } from '../types'

interface EditTaskModalProps {
  task: Task
  onClose: () => void
}

export function EditTaskModal({ task, onClose }: EditTaskModalProps) {
  const { t } = useI18n(dictionary)
  const toast = useToast()
  const labels = useTaskLabels()
  const update = useUpdateTask()
  const [touched, setTouched] = useState(false)
  const [title, setTitle] = useState(task.task_title)
  const [description, setDescription] = useState(task.description ?? '')
  const [deadline, setDeadline] = useState(task.deadline)
  const [priority, setPriority] = useState<TaskPriority>(task.task_priority)

  const errors = {
    title: !title.trim() || title.trim().length > taskTitleMax ? t('ts.edit.errTitle') : undefined,
    description: !description.trim() ? t('ts.form.errDescription') : undefined,
    deadline: !deadline ? t('ts.form.errDeadline') : undefined,
  }

  const save = () => {
    setTouched(true)
    if (errors.title || errors.description || errors.deadline) return
    update.mutate(
      {
        id: task.task_id,
        body: { task_title: title.trim(), description: description.trim(), deadline, task_priority: priority },
      },
      {
        onSuccess: () => {
          toast.success(t('ts.edit.saved'))
          onClose()
        },
        onError: (error) => toast.error(error.message),
      },
    )
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={t('ts.edit.title')}
      description={t('ts.edit.desc')}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {t('act.cancel')}
          </Button>
          <Button onClick={save} loading={update.isPending}>
            {t('act.save')}
          </Button>
        </>
      }
    >
      <div className="grid gap-4">
        <Field label={t('ts.form.name')} error={touched ? errors.title : undefined}>
          <Input value={title} onChange={(event) => setTitle(event.target.value)} />
        </Field>
        <Field label={t('ts.form.description')} error={touched ? errors.description : undefined}>
          <Textarea rows={3} value={description} onChange={(event) => setDescription(event.target.value)} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t('ts.form.deadline')} error={touched ? errors.deadline : undefined}>
            <Input type="date" value={deadline} onChange={(event) => setDeadline(event.target.value)} />
          </Field>
          <Field label={t('ts.form.priority')}>
            <Select
              value={priority}
              onChange={(event) => setPriority(event.target.value as TaskPriority)}
              options={taskPriorities.map((value) => ({ value, label: labels.priorityText(value) }))}
            />
          </Field>
        </div>
      </div>
    </Modal>
  )
}

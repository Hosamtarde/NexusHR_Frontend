import { useState } from 'react'
import { Button, Field, Input, Modal, Switch, Textarea, useToast } from '@/components/ui'
import { useI18n } from '@/i18n'
import { useCreateCategory, useUpdateCategory } from '../hooks'
import { dictionary } from '../i18n'
import {
  categoryDescriptionMax,
  categoryNameMax,
  type Category,
  type CategoryForm,
  type CategoryFormErrors,
} from '../types'

interface CategoryModalProps {
  category: Category | null
  onClose: () => void
}

export function CategoryModal({ category, onClose }: CategoryModalProps) {
  const { t } = useI18n(dictionary)
  const toast = useToast()
  const create = useCreateCategory()
  const update = useUpdateCategory()
  const [touched, setTouched] = useState(false)
  const [form, setForm] = useState<CategoryForm>(() => ({
    name: category?.category_name ?? '',
    description: category?.description ?? '',
    active: category?.is_active ?? true,
  }))
  const set = (patch: Partial<CategoryForm>) => setForm((current) => ({ ...current, ...patch }))

  const errors: CategoryFormErrors = {}
  if (!form.name.trim() || form.name.trim().length > categoryNameMax) errors.name = t('pf.cat.errName')
  if (form.description.trim().length > categoryDescriptionMax) errors.description = t('pf.cat.errDescription')

  const pending = create.isPending || update.isPending

  const done = (message: string) => ({
    onSuccess: () => {
      toast.success(message)
      onClose()
    },
    onError: (error: { message: string }) => toast.error(error.message),
  })

  const save = () => {
    setTouched(true)
    if (errors.name || errors.description) return
    const name = form.name.trim()
    const description = form.description.trim()
    if (category) {
      update.mutate(
        { id: category.category_id, body: { category_name: name, description, is_active: form.active } },
        done(t('pf.cat.saved')),
      )
      return
    }
    create.mutate(
      { category_name: name, ...(description ? { description } : {}), is_active: form.active },
      done(t('pf.cat.created')),
    )
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={category ? t('pf.cat.edit') : t('pf.cat.add')}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {t('act.cancel')}
          </Button>
          <Button onClick={save} loading={pending}>
            {t('act.save')}
          </Button>
        </>
      }
    >
      <div className="grid gap-4">
        <Field label={t('pf.cat.name')} error={touched ? errors.name : undefined}>
          <Input value={form.name} onChange={(event) => set({ name: event.target.value })} />
        </Field>
        <Field label={t('pf.cat.description')} optional error={touched ? errors.description : undefined}>
          <Textarea rows={3} value={form.description} onChange={(event) => set({ description: event.target.value })} />
        </Field>
        <Switch checked={form.active} onChange={(active) => set({ active })} label={t('pf.cat.active')} />
      </div>
    </Modal>
  )
}

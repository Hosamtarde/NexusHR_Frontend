import { Download, ExternalLink, FileText } from 'lucide-react'
import { Button, useToast } from '@/components/ui'
import { useI18n } from '@/i18n'
import { toApiError } from '@/lib/http'
import { useFetchCv } from '../hooks'
import { dictionary } from '../i18n'
import type { Application } from '../types'
import { cvName } from '../utils'

export function CvCard({ application }: { application: Application }) {
  const { t } = useI18n(dictionary)
  const toast = useToast()
  const fetchCv = useFetchCv()
  const name = cvName(application)
  const id = application.application_id

  const report = (error: unknown) => toast.error(t('rc.detail.cvFailed'), toApiError(error).message)

  const open = () => {
    const tab = window.open('', '_blank')
    fetchCv.mutate(id, {
      onSuccess: (blob) => {
        const url = URL.createObjectURL(blob)
        if (tab) tab.location.href = url
        else window.open(url, '_blank')
        window.setTimeout(() => URL.revokeObjectURL(url), 60000)
      },
      onError: (error) => {
        tab?.close()
        report(error)
      },
    })
  }

  const download = () => {
    fetchCv.mutate(id, {
      onSuccess: (blob) => {
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = name
        document.body.append(link)
        link.click()
        link.remove()
        URL.revokeObjectURL(url)
        toast.info(t('rc.detail.downloaded'), name)
      },
      onError: report,
    })
  }

  return (
    <div className="flex flex-wrap items-center gap-4 rounded-surface border border-ink-200 bg-ink-25 p-4">
      <span className="grid size-12 shrink-0 place-items-center rounded-control bg-danger-bg text-danger">
        <FileText className="size-6" strokeWidth={1.5} aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-ink-900" dir="ltr">
          {name}
        </p>
        <p className="text-sm text-ink-500">PDF</p>
      </div>
      <div className="flex gap-2">
        <Button variant="secondary" icon={ExternalLink} loading={fetchCv.isPending} onClick={open}>
          {t('rc.detail.open')}
        </Button>
        <Button icon={Download} loading={fetchCv.isPending} onClick={download}>
          {t('rc.detail.download')}
        </Button>
      </div>
    </div>
  )
}

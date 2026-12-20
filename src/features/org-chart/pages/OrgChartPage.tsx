import { useState } from 'react'
import { useMatch, useNavigate, useParams, useSearchParams } from 'react-router'
import { PageHeader } from '@/components/layout'
import { Segmented } from '@/components/ui'
import { useI18n } from '@/i18n'
import { OrgChartView } from '../components/OrgChartView'
import { OrgCircleView } from '../components/OrgCircleView'
import { OrgListView } from '../components/OrgListView'
import { dictionary } from '../i18n'
import { orgViews, type OrgView } from '../types'

function OrgChartScreen() {
  const { t } = useI18n(dictionary)
  const navigate = useNavigate()
  const params = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const onMe = useMatch('/org-chart/me') !== null
  const requested = params.userId === undefined ? null : Number(params.userId)
  const [branch, setBranch] = useState<number | null>(
    requested !== null && Number.isInteger(requested) ? requested : null,
  )

  const param = searchParams.get('view')
  const queryView = orgViews.find((item) => item === param) ?? 'chart'
  const view: OrgView = onMe ? 'me' : queryView

  const change = (next: OrgView) => {
    if (onMe) {
      navigate(next === 'me' ? '/org-chart/me' : `/org-chart?view=${next}`)
      return
    }
    setSearchParams(next === 'chart' ? {} : { view: next }, { replace: true })
  }

  return (
    <div>
      <PageHeader
        title={t('oc.title')}
        actions={
          <Segmented
            label={t('oc.title')}
            value={view}
            onChange={change}
            options={[
              { value: 'chart', label: t('oc.viewChart') },
              { value: 'list', label: t('oc.viewList') },
              { value: 'me', label: t('oc.viewMe') },
            ]}
          />
        }
      />
      {view === 'chart' && <OrgChartView branchId={branch} onOpen={setBranch} auto={params.userId === undefined} />}
      {view === 'list' && <OrgListView />}
      {view === 'me' && <OrgCircleView />}
    </div>
  )
}

export default function OrgChartPage() {
  const { userId } = useParams()
  return <OrgChartScreen key={userId ?? 'root'} />
}

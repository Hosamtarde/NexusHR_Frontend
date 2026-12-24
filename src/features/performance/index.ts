import { Target } from 'lucide-react'
import { defineFeature } from '@/app/feature'
import { dictionary } from './i18n'
import { CategoriesPage } from './pages/CategoriesPage'
import { EditPlanPage, NewPlanPage } from './pages/PlanFormPage'
import { FillReviewPage } from './pages/FillReviewPage'
import { MyReviewsPage } from './pages/MyReviewsPage'
import { PlanDetailPage } from './pages/PlanDetailPage'
import { PlansPage } from './pages/PlansPage'
import { ReviewDetailPage } from './pages/ReviewDetailPage'
import { ReviewsPage } from './pages/ReviewsPage'

const hr = ['hr_admin'] as const
const reviewers = ['hr_admin', 'manager'] as const
const everyone = ['hr_admin', 'manager', 'employee'] as const
const employee = ['employee'] as const

export default defineFeature({
  id: 'performance',
  routes: [
    { path: '/performance/categories', Component: CategoriesPage },
    { path: '/performance/plans', Component: PlansPage },
    { path: '/performance/plans/new', Component: NewPlanPage },
    { path: '/performance/plans/:id', Component: PlanDetailPage },
    { path: '/performance/plans/:id/edit', Component: EditPlanPage },
    { path: '/performance/reviews', Component: ReviewsPage },
    { path: '/performance/reviews/me', Component: MyReviewsPage },
    { path: '/performance/reviews/:id', Component: ReviewDetailPage },
    { path: '/performance/reviews/:id/fill', Component: FillReviewPage },
  ],
  access: [
    ['/performance/categories', reviewers],
    ['/performance/plans', reviewers],
    ['/performance/plans/new', hr],
    ['/performance/plans/:id', reviewers],
    ['/performance/plans/:id/edit', hr],
    ['/performance/reviews', reviewers],
    ['/performance/reviews/me', everyone],
    ['/performance/reviews/:id', everyone],
    ['/performance/reviews/:id/fill', reviewers],
  ],
  nav: [
    {
      id: 'performance',
      label: 'nav.performance',
      to: '/performance/reviews',
      icon: Target,
      group: 'work',
      paths: ['/performance'],
      roles: reviewers,
      tabs: [
        { label: 'tab.reviews', to: '/performance/reviews' },
        { label: 'tab.myReviews', to: '/performance/reviews/me' },
        { label: 'tab.plans', to: '/performance/plans' },
        { label: 'tab.categories', to: '/performance/categories' },
      ],
    },
    {
      id: 'my-performance',
      label: 'nav.myPerformance',
      to: '/performance/reviews/me',
      icon: Target,
      group: 'work',
      paths: ['/performance'],
      roles: employee,
    },
  ],
  dictionary,
})

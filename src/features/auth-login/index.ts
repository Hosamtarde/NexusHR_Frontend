import { defineFeature } from '@/app/feature'
import { dictionary } from './i18n'
import { LoginRoute } from './pages/LoginRoute'

export { dictionary }

export default defineFeature({
  id: 'auth-login',
  publicRoutes: [{ path: '/login', Component: LoginRoute }],
  dictionary,
})

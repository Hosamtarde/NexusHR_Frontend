import { KeyRound, UserRound } from 'lucide-react'
import { defineFeature } from '@/app/feature'
import { dictionary } from './i18n'
import { PasswordPage } from './pages/PasswordPage'
import { ProfilePage } from './pages/ProfilePage'

export { dictionary }

export default defineFeature({
  id: 'account',
  routes: [
    { path: '/account/profile', Component: ProfilePage },
    { path: '/account/password', Component: PasswordPage },
  ],
  access: [['/account/*', ['hr_admin', 'manager', 'employee']]],
  nav: [
    { id: 'account-profile', label: 'nav.profile', to: '/account/profile', icon: UserRound, group: 'general', sidebar: false },
    { id: 'account-password', label: 'nav.password', to: '/account/password', icon: KeyRound, group: 'general', sidebar: false },
  ],
  dictionary,
})
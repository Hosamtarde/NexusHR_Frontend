import { Bell } from 'lucide-react'
import { defineFeature } from '@/app/feature'
import { NotificationBell } from './components/NotificationBell'
import { dictionary } from './i18n'
import { NotificationsPage } from './pages/NotificationsPage'

export default defineFeature({
  id: 'notifications',
  routes: [{ path: '/notifications', Component: NotificationsPage }],
  access: [['/notifications', ['hr_admin', 'manager', 'employee']]],
  nav: [{ id: 'notifications', label: 'nav.notifications', to: '/notifications', icon: Bell, group: 'general', sidebar: false }],
  topbar: [NotificationBell],
  dictionary,
})
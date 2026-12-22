import { ListChecks } from 'lucide-react'
import { defineFeature } from '@/app/feature'
import { dictionary } from './i18n'
import NewTaskPage from './pages/NewTaskPage'
import TaskDetailPage from './pages/TaskDetailPage'
import { AllTasksPage, MyTasksPage, TeamTasksPage } from './pages/TasksListPage'

const hr = ['hr_admin'] as const
const manager = ['manager'] as const
const employee = ['employee'] as const
const staff = ['hr_admin', 'manager'] as const
const everyone = ['hr_admin', 'manager', 'employee'] as const

export default defineFeature({
  id: 'tasks',
  routes: [
    { path: '/tasks', Component: AllTasksPage },
    { path: '/tasks/mine', Component: MyTasksPage },
    { path: '/tasks/team', Component: TeamTasksPage },
    { path: '/tasks/new', Component: NewTaskPage },
    { path: '/tasks/:id', Component: TaskDetailPage },
  ],
  access: [
    ['/tasks', hr],
    ['/tasks/mine', everyone],
    ['/tasks/team', manager],
    ['/tasks/new', staff],
    ['/tasks/:id', everyone],
  ],
  nav: [
    {
      id: 'tasks',
      label: 'nav.tasks',
      to: '/tasks',
      icon: ListChecks,
      group: 'work',
      paths: ['/tasks'],
      roles: hr,
      tabs: [
        { label: 'tab.allTasks', to: '/tasks' },
        { label: 'tab.myTasks', to: '/tasks/mine' },
      ],
    },
    {
      id: 'tasks-team',
      label: 'nav.tasks',
      to: '/tasks/team',
      icon: ListChecks,
      group: 'work',
      paths: ['/tasks'],
      roles: manager,
      tabs: [
        { label: 'tab.teamTasks', to: '/tasks/team' },
        { label: 'tab.myTasks', to: '/tasks/mine' },
      ],
    },
    {
      id: 'my-tasks',
      label: 'nav.myTasks',
      to: '/tasks/mine',
      icon: ListChecks,
      group: 'work',
      paths: ['/tasks'],
      roles: employee,
    },
  ],
  dictionary,
})

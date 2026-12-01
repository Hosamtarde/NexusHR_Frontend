import type { RequestHandler } from 'msw'
import { handlers as authHandlers } from './auth'
import { handlers as employeeCardHandlers } from './employee-card'

const modules = import.meta.glob<RequestHandler[]>('../features/*/mocks.ts', { eager: true, import: 'handlers' })

export const handlers: RequestHandler[] = [...authHandlers, ...employeeCardHandlers, ...Object.values(modules).flat()]

import { RedirectIfAuthenticated } from '@/app/auth'
import { LoginPage } from './LoginPage'

export function LoginRoute() {
  return (
    <RedirectIfAuthenticated>
      <LoginPage />
    </RedirectIfAuthenticated>
  )
}

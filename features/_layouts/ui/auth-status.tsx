import { useUser } from "@/features/_layouts/hooks/useUser"
import LoginButton from "@/features/_layouts/header/login-button"
import { UserMenu } from "./user-menu" 
import { Badge } from "@/features/not/ui/badge"

export function AuthStatus() {
  const { user, isLoading, logout } = useUser();
  if (isLoading) return <Badge variant="outline" className="h-8.5 animate-pulse">불러오는 중...</Badge>

  if (!user) return <LoginButton />

  return <UserMenu user={user} onLogout={logout} />
}
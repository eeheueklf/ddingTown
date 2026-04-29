import { useMemo } from "react";
import { useUser } from "./useUser";
import { getDiscordAvatarUrl } from "@/lib/userUtils";

export function useAuth() {
  const { user, isLoading, logout } = useUser();

  const authProfile = useMemo(() => {
    if (!user) return null;
    return {
      ...user,
      avatarUrl: getDiscordAvatarUrl(user),
    };
  }, [user]);

  return {
    user: authProfile,
    isLoading,
    logout,
  };
}
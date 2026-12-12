// @/features/auth/hooks/useUser.ts
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query"
import { useEffect } from "react"
import { identifyUser, resetUser } from "@/lib/analytics/amplitude"
import { toast } from "sonner"
import * as authService from "../service/authService"
import { getDiscordAvatarUrl } from "@/lib/utils/userUtils"

export function useUser() {
  const queryClient = useQueryClient()

  // 유저 정보 조회 쿼리
  const query = useQuery({
    queryKey: ['authUser'],
    queryFn: authService.getCurrentUser,
    staleTime: 1000 * 60 * 30,
  })

  const user = query.data ? {
    ...query.data,
    avatarUrl: getDiscordAvatarUrl(query.data),
  } : null;

  useEffect(() => {
    if (query.data?.id) {
      identifyUser(query.data.id, { primary_job: query.data.primary_job ?? null })
    } else if (query.isFetched && !query.data) {
      resetUser()
    }
  }, [query.data?.id, query.isFetched])

  // 마인크래프트 ID 업데이트 뮤테이션
  const updateMinecraftIdMutation = useMutation({
    mutationFn: async (minecraftId: string) => {
      const user = query.data
      if (!user) throw new Error("로그인이 필요합니다.")
      return authService.updateProfileMinecraftId(user.id, minecraftId)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['authUser'] })
      toast.success("마인크래프트 ID가 저장되었습니다!")
    },
    onError: (error: any) => {
      toast.error("저장 실패: " + error.message)
    }
  })

  const updateNickname = useMutation({
    mutationFn: async (nickname: string) => {
      const user = query.data
      if (!user) throw new Error("로그인이 필요합니다.")
      return authService.updateProfileNickname(user.id, nickname)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['authUser'] })
      toast.success("한글닉네임이 저장되었습니다!")
    },
    onError: (error: any) => {
      if (error.code === '23505') {
        toast.error("중복된 닉네임입니다.")
      } else {
        toast.error("저장 실패: " + error.message)
      }
    }
  })

  const updateVillageNameMutation = useMutation({
    mutationFn: async (villageName: string) => {
      const user = query.data
      if (!user) throw new Error("로그인이 필요합니다.")
      return authService.updateProfileVillageName(user.id, villageName)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['authUser'] })
      toast.success("마을 이름이 저장되었습니다!")
    },
    onError: (error: any) => {
      toast.error("저장 실패: " + error.message)
    }
  })

  const updateProfilePublicMutation = useMutation({
    mutationFn: async (isPublic: boolean) => {
      const user = query.data
      if (!user) throw new Error("로그인이 필요합니다.")
      return authService.updateProfilePublic(user.id, isPublic)
    },
    onSuccess: (_data, isPublic) => {
      queryClient.invalidateQueries({ queryKey: ['authUser'] })
      toast.success(isPublic ? "프로필이 공개로 설정됐어요." : "프로필이 비공개로 설정됐어요.")
    },
    onError: (error: any) => {
      toast.error("저장 실패: " + error.message)
    }
  })

  const updatePrimaryJobMutation = useMutation({
    mutationFn: async (job: 'miner' | 'farmer' | 'fisher' | 'hunter' | null) => {
      const user = query.data
      if (!user) throw new Error("로그인이 필요합니다.")
      return authService.updateProfilePrimaryJob(user.id, job)
    },
    onSuccess: (_data, job) => {
      queryClient.invalidateQueries({ queryKey: ['authUser'] })
      if (job) toast.success("주 전문가가 저장되었습니다!")
    },
    onError: (error: any) => {
      toast.error("저장 실패: " + error.message)
    }
  })

  // 로그아웃 처리
  const logout = async () => {
    try {
      await authService.signOut()
      queryClient.setQueryData(['authUser'], null)
      toast.success("로그아웃되었어요")
      window.location.href = "/"
    } catch (error) {
      toast.error("로그아웃 실패!")
    }
  }

  const deleteAccountMutation = useMutation({
    mutationFn: authService.deleteAccount,
    onSuccess: () => {
      queryClient.setQueryData(['authUser'], null)
      toast.success("탈퇴가 완료되었어요")
      window.location.href = "/"
    },
    onError: () => {
      toast.error("탈퇴하지 못했어요. 잠시 후 다시 시도해 주세요.")
    }
  })

  return {
    ...query,
    user,
    isLoggedIn: !!query.data,
    updateMinecraftId: updateMinecraftIdMutation.mutate,
    updateNickname: updateNickname.mutate,
    updatePrimaryJob: updatePrimaryJobMutation.mutate,
    updateVillageName: updateVillageNameMutation.mutate,
    updateProfilePublic: updateProfilePublicMutation.mutate,
    isUpdating: updateMinecraftIdMutation.isPending || updatePrimaryJobMutation.isPending || updateVillageNameMutation.isPending || updateProfilePublicMutation.isPending,
    logout,
    deleteAccount: deleteAccountMutation.mutate,
    isDeletingAccount: deleteAccountMutation.isPending,
  }
}


/**
 * 유저의 판매 중인 아이템 개수를 가져오는 훅입니다.
 */
export function useTradeCounts(userId: string | undefined) {
  return useQuery({
    queryKey: ['trade-counts', userId],
    queryFn: async () => {
      if (!userId) return { selling: 0, buying: 0 };
      const { selling, buying } = await authService.getTradeCounts(userId);

      return { selling, buying };
    },
    enabled: !!userId,
    staleTime: 1000 * 60 * 5,
  });
}


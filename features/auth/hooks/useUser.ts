import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query"
import { toast } from "sonner"
import { User } from "@/types/user"
import { createBrowserClient } from "@supabase/ssr"
const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)
export function useUser() {
  const queryClient = useQueryClient()
  const query = useQuery<User | null>({
    queryKey: ['authUser'],
    queryFn: async () => {
      const { data: { user: authUser } } = await supabase.auth.getUser()
      if (!authUser) return null

      const { custom_claims, avatar_url } = authUser.user_metadata
      const { data: profile, error } = await supabase
        .from('profiles')
        .upsert({
          id: authUser.id,
          name: custom_claims.global_name,
          avatar_url: avatar_url,
        })
        .select('*')
        .single()

        if (error) {
          console.error("프로필 동기화 실패:", error)
          return null
        }
      return profile as User
    },
    staleTime: 1000 * 60 * 5,
  })

  const updateMinecraftId = useMutation({
    mutationFn: async (minecraftId: string) => {
      const { data: { user: authUser } } = await supabase.auth.getUser()
      if (!authUser) throw new Error("로그인이 필요합니다.")

      const { error } = await supabase
        .from('profiles')
        .update({ minecraft_id: minecraftId }) // DB에 minecraft_id 컬럼이 있다고 가정합니다.
        .eq('id', authUser.id)

      if (error) throw error
    },
    onSuccess: () => {
      // 성공 시 유저 데이터를 다시 불러와서 UI를 갱신합니다.
      queryClient.invalidateQueries({ queryKey: ['authUser'] })
      toast.success("마인크래프트 ID가 저장되었습니다!")
    },
    onError: (error) => {
      toast.error("저장 실패: " + error.message)
    }
  })

  const logout = async () => {
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error

      // 캐시를 즉시 비워서 UI를 로그인 전으로 돌립니다.
      queryClient.setQueryData(['authUser'], null)
      toast.success("로그아웃되었어요")
      
      // 필요한 경우 메인으로 이동
      window.location.href = "/"
    } catch (error) {
      toast.error("로그아웃 실패!")
      console.error(error)
    }
  }
  return{
    ...query,
    user: query.data,
    isLoggedIn: !!query.data,
    updateMinecraftId: updateMinecraftId.mutate,
    isUpdating: updateMinecraftId.isPending,
    logout
  }
}
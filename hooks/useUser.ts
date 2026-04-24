import { useQuery, useQueryClient } from "@tanstack/react-query"
import { createBrowserClient } from "@supabase/ssr"
import { toast } from "sonner"

export function useUser() {
  const queryClient = useQueryClient()
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  const query = useQuery({
    queryKey: ['authUser'],
    queryFn: async () => {
      const { data: { user: authUser } } = await supabase.auth.getUser()
      if (!authUser) return null

      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authUser.id)
        .single()

      return profile
    },
    staleTime: 1000 * 60 * 5,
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
    logout
  }
}
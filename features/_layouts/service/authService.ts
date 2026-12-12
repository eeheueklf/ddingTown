// @/features/auth/service/authService.ts
import { createBrowserClient } from "@supabase/ssr"
import { User, PrimaryJob } from "@/lib/types/user"

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

/**
 * 현재 인증된 사용자 정보를 가져오고 프로필을 동기화합니다.
 */
export const getCurrentUser = async (): Promise<User | null> => {
  const { data: { user: authUser } } = await supabase.auth.getUser()
  if (!authUser) return null
  const { custom_claims, avatar_url, provider_id, full_name } = authUser.user_metadata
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
    throw new Error("프로필 동기화 실패: " + error.message)
  }

  return { ...profile, discord_id: full_name ?? profile.name, provider_id } as User
}

/**
 * 마인크래프트 ID를 업데이트합니다.
 */
const MINECRAFT_ID_COOLDOWN_MS = 60_000

export const updateProfileMinecraftId = async (userId: string, minecraftId: string) => {
  const { data: current, error: fetchError } = await supabase
    .from('profiles')
    .select('minecraft_id_updated_at')
    .eq('id', userId)
    .single()
  if (fetchError) throw fetchError

  const last = current?.minecraft_id_updated_at ? new Date(current.minecraft_id_updated_at).getTime() : 0
  const remainingMs = MINECRAFT_ID_COOLDOWN_MS - (Date.now() - last)
  if (remainingMs > 0) {
    throw new Error(`Minecraft ID는 ${Math.ceil(remainingMs / 1000)}초 뒤에 다시 바꿀 수 있어요.`)
  }

  let minecraftUuid: string | null = null
  const trimmed = minecraftId.trim()
  if (/^[A-Za-z0-9_]{3,16}$/.test(trimmed)) {
    try {
      const res = await fetch(`/api/minecraft/uuid?name=${encodeURIComponent(trimmed)}`)
      if (res.ok) {
        const data = (await res.json()) as { uuid: string | null }
        minecraftUuid = data.uuid
      }
    } catch {
      minecraftUuid = null
    }
  }

  const { error } = await supabase
    .from('profiles')
    .update({ minecraft_id: minecraftId, minecraft_uuid: minecraftUuid })
    .eq('id', userId)

  if (error) {
    if (error.message?.includes('MINECRAFT_ID_COOLDOWN')) {
      throw new Error('Minecraft ID는 1분에 한 번만 바꿀 수 있어요.')
    }
    throw error
  }
  return true
}


/**
 * 주력 직업을 업데이트합니다. null 전달 시 미설정으로 초기화.
 */
export const updateProfilePrimaryJob = async (userId: string, job: PrimaryJob | null) => {
  const { error } = await supabase
    .from('profiles')
    .update({ primary_job: job })
    .eq('id', userId)

  if (error) throw error
  return true
}

/**
 * 한글닉을 업데이트합니다.
 */
export const updateProfileNickname = async (userId: string, nickname: string) => {
  const { error } = await supabase
    .from('profiles')
    .update({ nickname: nickname })
    .eq('id', userId)

  if (error) throw error
  return true
}

/**
 * 마을 이름을 업데이트합니다.
 */
export const updateProfileVillageName = async (userId: string, villageName: string) => {
  const { error } = await supabase
    .from('profiles')
    .update({ village_name: villageName || null })
    .eq('id', userId)

  if (error) throw error
  return true
}

/**
 * 프로필 공개 여부를 업데이트합니다.
 */
export const updateProfilePublic = async (userId: string, isPublic: boolean) => {
  const { error } = await supabase
    .from('profiles')
    .update({ is_profile_public: isPublic })
    .eq('id', userId)

  if (error) throw error
  return true
}

/**
 * 로그아웃을 수행합니다.
 */
export const signOut = async () => {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

/**
 * 회원 탈퇴. 서버에서 계정을 지운 뒤, 이미 무효가 된 세션을 이 브라우저에서만 비웁니다.
 */
export const deleteAccount = async () => {
  const res = await fetch('/api/account/delete', { method: 'POST' })
  if (!res.ok) throw new Error(`탈퇴 실패 (${res.status})`)
  await supabase.auth.signOut({ scope: 'local' })
}

export const getProfileById = async (userId: string): Promise<User | null> => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()
  if (error) return null
  return data as User
}

/**
 * 특정 유저의 현재 판매/구입 중인 Post 개수를 조회합니다.
 */
export const getTradeCounts = async (userId: string) => {
  const { data, error } = await supabase.rpc('get_total_trade_counts', { 
      p_user_id: userId 
    });
  if (error) throw error;
  return data ?? { selling: 0, buying: 0 };
};


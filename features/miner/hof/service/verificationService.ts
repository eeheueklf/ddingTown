import { createBrowserClient } from "@supabase/ssr";
import { toast } from 'sonner'

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export interface RankBoardEntry {
  id: string;
  minecraftUsername: string;
  nickname: string;
  level: number;
  imageUrl: string;
  comment: string;
  date: string;
}

export async function getRankBoardData(itemType: string): Promise<RankBoardEntry[]> {
  const { data, error } = await supabase
    .from('item_verifications')
    .select(`
      id,
      level,
      image_url,
      comment,
      created_at,
      profiles (
        name,
        minecraft_id
      )
    `)
    .eq('item_type', itemType)
    .eq('status', 'approved')
    .order('level', { ascending: false });
    console.log(data)

  if (error) throw error;

  return (data ?? []).map((item: any) => ({
    id: item.id,
    minecraftUsername: item.profiles?.minecraft_id ?? 'unknown',
    nickname: item.profiles?.name ?? '익명 광부',
    level: item.level,
    imageUrl: item.image_url ?? '',
    comment: item.comment ?? '',
    date: new Date(item.created_at).toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }),
  }));
}

export interface VerificationPayload {
  itemType: string;
  level: string;
  comment: string;
  imageFile: File;
}

export async function submitVerification(payload: VerificationPayload): Promise<void> {
  // 0. 현재 로그인한 유저 정보 가져오기
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  
  if (userError || !user) {
    toast.error("로그인이 필요한 서비스입니다.");
    throw new Error('로그인이 필요한 서비스입니다.');
  }

  try {
    const fileExt = payload.imageFile.name.split('.').pop();
    const filePath = `${user.id}/${payload.itemType}_${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('item-certifications') // 아까 만든 스토리지 버킷 이름
      .upload(filePath, payload.imageFile);

    if (uploadError) throw uploadError;

    // 2. 업로드된 이미지의 Public URL 확보
    const { data: { publicUrl } } = supabase.storage
      .from('item-certifications')
      .getPublicUrl(filePath);

    const { data: profile } = await supabase
      .from('profiles')
      .select('name, minecraft_id')
      .eq('id', user.id)
      .single();

    // 3. item_verifications 테이블에 데이터 Insert
    const { error: insertError } = await supabase
      .from('item_verifications')
      .insert({
        profile_id: user.id, // profiles 테이블과 auth.users의 ID가 같으므로 그대로 사용
        item_type: payload.itemType,
        level: parseInt(payload.level, 10), // string을 integer로 변환
        image_url: publicUrl,
        comment: payload.comment,
        status: 'pending' // 기본값은 pending이지만 명시적으로 작성
      });

    if (insertError) throw insertError;

    await fetch(process.env.NEXT_PUBLIC_DISCORD_WEBHOOK_URL!, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        content: `🔔 **새로운 인증 신청 도착!\n**유저**: ${profile?.name || '알 수 없음'} (${profile?.minecraft_id || 'ID 없음'})\n**레벨**: +${payload.level}\n**코멘트**: ${payload.comment || '없음'}\n[이미지 확인하기](${publicUrl})`
      })
    });

  } catch (error: any) {
    console.error('인증 신청 중 오류 발생:', error.message);
    throw new Error(error.message || '인증 신청에 실패했습니다.');
  }
}

export async function updateVerificationStatus(
  id: string, 
  status: 'approved' | 'rejected', 
  reason?: string
): Promise<void> {
  const { error } = await supabase
    .from('item_verifications')
    .update({ 
      status, 
      rejection_reason: reason || null,
      updated_at: new Date().toISOString() 
    })
    .eq('id', id);

  if (error) throw error;
}

export async function getMyLatestVerification() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from('item_verifications')
    .select('status, rejection_reason, created_at')
    .eq('profile_id', user.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  if (error && error.code !== 'PGRST116') throw error; // PGRST116은 데이터가 없다는 뜻
  return data;
}
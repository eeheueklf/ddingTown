import { createBrowserClient } from "@supabase/ssr";
import { toast } from 'sonner'

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export interface CommentEntry {
  id: string;
  content: string;
  userId:string;
  minecraftUsername: string;
  minecraftUuid: string | null;
  nickname:string;
  date: string;
}

export interface RankBoardEntry {
  id: string;
  profileId: string;
  name:string;
  minecraftUsername: string;
  minecraftUuid: string | null;
  nickname:string;
  level: number;
  imageUrl: string;
  itemType:string;
  comment: string;
  date: string;
  createdAtIso: string;
  isNew: boolean;
  isFirstTimer: boolean;
  comments: CommentEntry[];
}

export async function getRankBoardData(): Promise<RankBoardEntry[]> {
  const { data, error } = await supabase
    .from('item_verifications')
    .select(`
      id,
      profile_id,
      level,
      image_url,
      comment,
      created_at,
      item_type,
      profiles (
        name,
        minecraft_id,
        minecraft_uuid,
        nickname
      ),item_verification_comments (
        id,
        content,
        created_at,
        profiles (
          id,
          minecraft_id,
          minecraft_uuid,
          nickname
        )
      )
    `)
    .eq('status', 'approved')
    .order('level', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) throw error;

  const now = Date.now();
  const NEW_THRESHOLD = 7 * 24 * 60 * 60 * 1000;

  const raw = (data ?? []).map((item: any) => ({
    id: item.id,
    profileId: item.profile_id,
    minecraftUsername: item.profiles?.minecraft_id ?? 'unknown',
    minecraftUuid: item.profiles?.minecraft_uuid ?? null,
    nickname: item.profiles?.nickname,
    name: item.profiles?.name ?? '익명',
    level: item.level,
    imageUrl: item.image_url ?? '',
    comment: item.comment ?? '',
    itemType: item.item_type ?? '',
    date: new Date(item.created_at).toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }),
    createdAtIso: item.created_at,
    isNew: (now - new Date(item.created_at).getTime()) < NEW_THRESHOLD,
    isFirstTimer: false,
    comments: (item.item_verification_comments ?? [])
      .sort((a: any, b: any) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
      .map((c: any) => ({
        id: c.id,
        content: c.content,
        userId: c.profiles.id,
        minecraftUsername: c.profiles?.minecraft_id ?? 'unknown',
        minecraftUuid: c.profiles?.minecraft_uuid ?? null,
        nickname: c.profiles?.nickname,
        date: new Date(c.created_at).toLocaleDateString('ko-KR', {
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit'
        })
      }))
  }));

  const counts: Record<string, number> = {};
  for (const e of raw) counts[e.minecraftUsername] = (counts[e.minecraftUsername] ?? 0) + 1;

  return raw.map(e => ({ ...e, isFirstTimer: counts[e.minecraftUsername] === 1 }));
}

// 신청 Discord 알림은 서버(app/api/hof/notify)에서 보낸다. 알림 실패가 신청 자체를 실패로 만들지 않게 오류는 기록만 한다.
async function notifyHof(id: string) {
  try {
    const res = await fetch('/api/hof/notify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    if (!res.ok) console.error('알림 전송 실패:', res.status);
  } catch (e) {
    console.error('알림 전송 실패:', e);
  }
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
    const timestamp = Date.now();
    const fileExt = payload.imageFile.name.split('.').pop();
    const filePath = `${user.id}/${payload.itemType}_${timestamp}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('item-certifications')
      .upload(filePath, payload.imageFile);

    if (uploadError) throw uploadError;

    // 2. 업로드된 이미지의 Public URL 확보
    const { data: { publicUrl } } = supabase.storage
      .from('item-certifications')
      .getPublicUrl(filePath);

    // 3. item_verifications 테이블에 데이터 Insert
    const { data: inserted, error: insertError } = await supabase
      .from('item_verifications')
      .insert({
        profile_id: user.id,
        item_type: payload.itemType,
        level: parseInt(payload.level, 10),
        image_url: publicUrl,
        comment: payload.comment,
        status: 'pending',
      })
      .select('id')
      .single();

    if (insertError) throw insertError;

    await notifyHof(inserted.id);

  } catch (error: any) {
    console.error('공유 신청 중 오류 발생:', error.message);
    throw new Error(error.message || '공유 신청에 실패했습니다.');
  }
}


export interface MyHofStatus {
  hasApproved: boolean
  hasPending: boolean
  approvedCount: number
  pendingCount: number
}

export async function getMyHofStatus(userId: string): Promise<MyHofStatus> {
  const { data, error } = await supabase
    .from('item_verifications')
    .select('status')
    .eq('profile_id', userId)

  if (error) throw error

  const rows = data ?? []
  const approvedCount = rows.filter(r => r.status === 'approved').length
  const pendingCount = rows.filter(r => r.status === 'pending').length

  return {
    hasApproved: approvedCount > 0,
    hasPending: pendingCount > 0,
    approvedCount,
    pendingCount,
  }
}

export async function getMyLatestVerification(itemType: string) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from('item_verifications')
    .select('status, rejection_reason, created_at')
    .eq('profile_id', user.id)
    .eq('item_type', itemType)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

export async function addVerificationComment(verificationId: string, content: string): Promise<void> {
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  
  if (userError || !user) {
    toast.error("로그인이 필요한 서비스입니다.");
    throw new Error('Unauthorized');
  }

  if (!content.trim()) return;

  try {
    const { error } = await supabase
      .from('item_verification_comments')
      .insert({
        verification_id: verificationId,
        profile_id: user.id,
        content: content.trim()
      });

    if (error) throw error;
    
    toast.success("댓글이 등록되었습니다.");
  } catch (error: any) {
    console.error('댓글 작성 오류:', error.message);
    toast.error("댓글 등록에 실패했습니다.");
    throw error;
  }
}

/**
 * 특정 댓글을 삭제합니다.
 */
export async function deleteVerificationComment(commentId: string): Promise<void> {
  const { error } = await supabase
    .from('item_verification_comments')
    .delete()
    .eq('id', commentId);

  if (error) {
    console.error('댓글 삭제 오류:', error.message);
    throw error;
  }
}


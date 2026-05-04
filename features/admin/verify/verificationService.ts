import { createBrowserClient } from "@supabase/ssr";

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)
export async function getPendingVerifications() {
  const { data, error } = await supabase
    .from('item_verifications')
    .select(`
      *,
      profiles (
        name,
        minecraft_id
      )
    `)
    .eq('status', 'pending')
    .order('created_at', { ascending: true }); // 오래된 신청부터 처리

  if (error) throw error;
  return data;
}

export async function updateVerificationStatus(
  id: string, 
  status: 'approved' | 'rejected', 
  reason?: string
): Promise<void> {
  if (status === 'approved') {
    // 1. 현재 신청 건의 정보를 가져옵니다.
    const { data: currentItem } = await supabase
      .from('item_verifications')
      .select('profile_id, item_type')
      .eq('id', id)
      .single();

    if (currentItem) {
      // 2. 같은 유저의 같은 아이템 중 이미 'approved' 상태인 기존 데이터를 삭제합니다.
      await supabase
        .from('item_verifications')
        .delete()
        .eq('profile_id', currentItem.profile_id)
        .eq('item_type', currentItem.item_type)
        .eq('status', 'approved')
        .neq('id', id); // 현재 처리 중인 건은 삭제 대상에서 제외
    }
  }

  // 3. 현재 신청 건을 승인 또는 반려 처리합니다.
  const { error } = await supabase
    .from('item_verifications')
    .update({ 
      status, 
      rejection_reason: reason || null,
    })
    .eq('id', id);

  if (error) throw error;
}
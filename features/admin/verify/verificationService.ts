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

// 상태 업데이트 (승인/반려)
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
    })
    .eq('id', id);

  if (error) throw error;

  // 디스코드 알림 추가 (선택 사항)
}
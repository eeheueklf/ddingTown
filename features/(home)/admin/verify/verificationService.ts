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

export async function getApprovedVerifications() {
  const { data, error } = await supabase
    .from('item_verifications')
    .select(`
      item_type,
      level,
      comment,
      created_at,
      profiles (
        minecraft_id,
        nickname
      )
    `)
    .eq('status', 'approved')
    .order('created_at', { ascending: true });

  if (error) throw error;
  return data;
}

export async function updateVerificationStatus(
  id: string, 
  status: 'approved' | 'rejected', 
  reason?: string
): Promise<void> {
  // 현재 신청 건을 승인 또는 반려 처리합니다.
  const { error } = await supabase
    .from('item_verifications')
    .update({ 
      status, 
      rejection_reason: reason || null,
    })
    .eq('id', id);

  if (error) throw error;
}
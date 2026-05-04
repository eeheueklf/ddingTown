export interface VerificationPayload {
  itemType: string;
  level: string;
  comment: string;
  imageFile: File;
}

export async function submitVerification(payload: VerificationPayload): Promise<void> {
  // 1. Supabase Storage 이미지 업로드
  // 2. publicUrl 확보 후 item_verifications 테이블 Insert
  console.log('제출 데이터:', payload);
  alert('인증 신청이 완료되었습니다! 관리자 승인 후 리스트에 나타납니다.');
}

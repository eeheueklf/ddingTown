'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from "@/shared/ui/table";
import { Button } from "@/shared/ui/button";
import { Badge } from "@/shared/ui/badge";
import { ExternalLink, Check, X, Download } from "lucide-react";
import { toast } from "sonner";
import { getApprovedVerifications, getPendingVerifications, updateVerificationStatus } from '@/features/(home)/admin/verify/verificationService';
import { RejectDialog } from '@/features/(home)/admin/verify/reject-dialog';
import { PriceUploadButton } from '@/features/(home)/admin/verify/price-upload-dialog';
import { reportPrices, type PriceReport } from '@/features/(home)/admin/verify/price-report-service';
import { EXPLORATION_KEY_BY_NAME, INSCRIPTION_KEY_BY_NAME } from '@/features/(home)/admin/verify/parse-mark-prices';
import { EXPLORATION_PRICES_KEY, useLatestExplorationPrices } from '@/shared/hooks/use-exploration-prices';
import {
  INSCRIPTION_HISTORY_KEY,
  INSCRIPTION_PRICES_KEY,
  INSCRIPTION_SPARKLINES_KEY,
  useLatestInscriptionPrices,
} from '@/shared/hooks/use-inscription-prices';

export default function AdminVerifyPage() {
  const queryClient = useQueryClient();

  // 1. 데이터 페칭[cite: 3]
  const { data: pendingItems, isLoading } = useQuery({
    queryKey: ['admin', 'pending-verifications'],
    queryFn: getPendingVerifications,
  });

  // 2. 상태 업데이트 뮤테이션[cite: 3]
  const mutation = useMutation({
    mutationFn: ({ id, status, reason }: { id: string; status: 'approved' | 'rejected'; reason?: string }) => 
      updateVerificationStatus(id, status, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'pending-verifications'] });
      toast.success("처리가 완료되었습니다.");
    },
    onError: (error: any) => toast.error(`오류 발생: ${error.message}`),
  });

  const handleApprove = (id: string) => {
    if (confirm("정말 승인하시겠습니까? 명예의 전당에 즉시 노출됩니다.")) {
      mutation.mutate({ id, status: 'approved' });
    }
  };

  const exportMutation = useMutation({
    mutationFn: getApprovedVerifications,
    onSuccess: (rows) => {
      const blob = new Blob([JSON.stringify(rows, null, 1)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `approved-${new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' })}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(`승인 건 ${rows.length}개를 내보냈습니다.`);
    },
    onError: (error: any) => toast.error(`오류 발생: ${error.message}`),
  });

  const inscriptionPrices = useLatestInscriptionPrices();

  const priceUploadMutation = useMutation({
    mutationFn: (rows: PriceReport[]) => reportPrices("inscription_price_reports", rows),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: INSCRIPTION_PRICES_KEY });
      queryClient.invalidateQueries({ queryKey: INSCRIPTION_HISTORY_KEY });
      queryClient.invalidateQueries({ queryKey: INSCRIPTION_SPARKLINES_KEY });
      toast.success("시세가 등록되었습니다.");
    },
    onError: (error: any) => {
      if (error?.message === "UNAUTHORIZED") {
        toast.error("로그인이 필요한 기능입니다.");
      } else {
        console.error("각인석 시세 등록 오류:", error);
        toast.error("시세 등록에 실패했습니다.");
      }
    },
  });

  const explorationPrices = useLatestExplorationPrices();

  const explorationUploadMutation = useMutation({
    mutationFn: (rows: PriceReport[]) => reportPrices("exploration_price_reports", rows),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EXPLORATION_PRICES_KEY });
      toast.success("시세가 등록되었습니다.");
    },
    onError: (error: any) => {
      if (error?.message === "UNAUTHORIZED") {
        toast.error("로그인이 필요한 기능입니다.");
      } else {
        console.error("탐사선 시세 등록 오류:", error);
        toast.error("시세 등록에 실패했습니다.");
      }
    },
  });

  if (isLoading) return <div className="p-10 text-center">불러오는 중...</div>;

  return (
    <div className="container mx-auto py-10">
      <section className="mb-10 space-y-3">
        <h2 className="text-lg font-bold">시세 업로드</h2>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">각인석</span>
          <PriceUploadButton
            label="각인석"
            keyByName={INSCRIPTION_KEY_BY_NAME}
            prices={inscriptionPrices}
            onSubmit={(rows, onSuccess) => priceUploadMutation.mutate(rows, { onSuccess })}
            isSubmitting={priceUploadMutation.isPending}
          />
        </div>
        <p className="text-xs text-muted-foreground">
          탐사선 보상 검색어: 열쇠 스톤 결정 스태미나 인챈트 램프 스킬 리롤 봉인 획득 골든티켓 겉날개
        </p>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">탐사선 보상</span>
          <PriceUploadButton
            label="탐사선 보상"
            keyByName={EXPLORATION_KEY_BY_NAME}
            prices={explorationPrices}
            onSubmit={(rows, onSuccess) => explorationUploadMutation.mutate(rows, { onSuccess })}
            isSubmitting={explorationUploadMutation.isPending}
          />
        </div>
      </section>

      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold">공유 대기 목록 ({pendingItems?.length || 0})</h1>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={exportMutation.isPending}
            onClick={() => exportMutation.mutate()}
          >
            <Download className="size-4 mr-1" /> 승인 건 내보내기
          </Button>
          <Badge variant="outline">관리자 전용</Badge>
        </div>
      </div>

      <div className="rounded-md border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[150px]">신청일</TableHead>
              <TableHead>유저 (마인크래프트 ID)</TableHead>
              <TableHead>아이템 / 레벨</TableHead>
              <TableHead>이미지</TableHead>
              <TableHead className="text-right">액션</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pendingItems?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                  대기 중인 신청 건이 없습니다.
                </TableCell>
              </TableRow>
            ) : (
              pendingItems?.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="text-xs text-muted-foreground">
                    {new Date(item.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{item.profiles?.name}</div>
                    <div className="text-xs text-muted-foreground">{item.profiles?.minecraft_id}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="mr-2">{item.item_type}</Badge>
                    <span className="font-bold text-emerald-600">+{item.level}</span>
                  </TableCell>
                  <TableCell>
                    <a href={item.image_url} target="_blank" className="flex items-center gap-1 text-xs text-blue-500 hover:underline">
                      <ExternalLink className="size-3" /> 원본 보기
                    </a>
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    {/* 기존 반려 버튼 대신 RejectDialog 사용 */}
                    <RejectDialog 
                        onReject={(reason) => mutation.mutate({ id: item.id, status: 'rejected', reason })} 
                    />
                    
                    <Button 
                        size="sm" 
                        className="bg-emerald-500 hover:bg-emerald-600 text-white"
                        onClick={() => handleApprove(item.id)}
                    >
                        <Check className="size-4 mr-1" /> 승인
                    </Button>
                    </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
// features/inventory/components/InventoryScanner.tsx
"use client"

import { Input } from "@/features/not/ui/input"; // FSD 구조 활용
import { useInventoryScanner } from "./useInventoryScanner";

export function InventoryScanner() {
  const { mutate, data: levels, isPending } = useInventoryScanner();

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) mutate(file);
  };

  return (
    <div className="space-y-6 p-6 border rounded-3xl bg-card shadow-sm">
      <div className="text-center space-y-1">
        <h3 className="text-lg font-bold tracking-tight">강화 수치 스캔</h3>
        <p className="text-xs text-muted-foreground">인벤토리 스크린샷을 업로드하세요.</p>
      </div>

      <div className="relative group">
        <Input 
          type="file" 
          accept="image/*" 
          onChange={handleUpload} 
          className="hidden" 
          id="ocr-upload" 
        />
        <label 
          htmlFor="ocr-upload" 
          className="flex flex-col items-center justify-center border-2 border-dashed border-primary/20 rounded-2xl p-10 hover:bg-primary/5 hover:border-primary/40 transition-all cursor-pointer"
        >
          <div className="p-3 bg-primary/10 rounded-full mb-3 group-hover:scale-110 transition-transform">
            {/* <Search className="w-6 h-6 text-primary" /> */}
          </div>
          <span className="text-sm font-medium">파일 선택하기</span>
        </label>
      </div>

      {/* 결과 확인 영역 (이곳에 추출된 숫자가 보입니다) */}
      <div className="min-h-[120px] bg-secondary/10 rounded-2xl p-4">
        {isPending && (
          <div className="flex flex-col items-center justify-center h-full gap-2 py-6">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
            <p className="text-[10px] text-muted-foreground animate-pulse">이미지 분석 중...</p>
          </div>
        )}

        {/* {levels && levels.length > 0 ? (
          <div className="space-y-3">
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">추출된 강화 수치</p>
            <div className="flex flex-wrap gap-2">
              {levels.map((level, i) => (
                <div 
                  key={i} 
                  className="flex items-center justify-center size-12 bg-background border-2 border-primary/30 rounded-xl shadow-inner group hover:border-primary transition-colors"
                >
                  <span className="text-sm font-black text-primary group-hover:scale-110 transition-transform">
                    +{level}
                  </span>
                </div>
              ))}
            </div>
            <button className="w-full mt-4 py-2 bg-primary text-primary-foreground text-xs font-bold rounded-xl hover:bg-primary/90">
              내 인벤토리에 적용하기
            </button>
          </div>
        ) : !isPending && (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <p className="text-xs italic">스캔 결과가 여기에 표시됩니다.</p>
          </div>
        )} */}
      </div>
    </div>
  );
}
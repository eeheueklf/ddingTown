'use client';

import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger
} from "@/shared/ui/dialog";
import {
  AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle,
  AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction
} from "@/shared/ui/alert-dialog";
import { Button } from "@/shared/ui/button";
import { Label } from "@/shared/ui/label";
import { Textarea } from "@/shared/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/shared/ui/select";
import { AlertCircle, Camera, Clipboard, ImageUp, Info } from "lucide-react";
import { useVerificationForm } from '../hooks/useVerificationForm';
const ITEM_LABELS: Record<string, string> = {
  pickaxe: '세이지 곡괭이',
  hoe: '세이지 괭이',
  stick: '세이지 낚싯대',
  sword: '세이지 대검',
};

export default function VerificationDialog() {
  const {
    open,
    showConfirm,
    setShowConfirm,
    isSubmitting,
    previewUrl,
    extraPreviewUrl,
    form,
    setForm,
    fileInputRef,
    extraFileInputRef,
    handleOpenChange,
    handleImageChange,
    handleExtraImageChange,
    handleSubmit,
    handleConfirm,
    user,
    lastStatus,
  } = useVerificationForm();

  return (
    <>
      <AlertDialog open={showConfirm} onOpenChange={setShowConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>인증 정보를 확인해주세요</AlertDialogTitle>
            <AlertDialogDescription>
              아래 내용으로 인증 신청이 접수됩니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-3 rounded-lg bg-secondary/50 p-4 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">마인크래프트 ID</span>
              <span className="font-medium font-mono">{user?.minecraft_id || '미설정'}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">한글 닉네임</span>
              <span className="font-medium">{user?.nickname || '미설정'}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">아이템</span>
              <span className="font-medium">{ITEM_LABELS[form.itemType] ?? form.itemType}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">강화 수치</span>
              <span className="font-medium">+{form.level}</span>
            </div>
            {form.comment && (
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground shrink-0">한 줄 소감</span>
                <span className="font-medium text-right">{form.comment}</span>
              </div>
            )}
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>취소</AlertDialogCancel>
            <AlertDialogAction
              className="bg-zinc-900 text-white hover:bg-zinc-800"
              onClick={handleConfirm}
            >
              신청 완료
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogTrigger asChild>
          <Button className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 px-6 rounded-2xl shadow-xl shadow-emerald-500/20 transition-all hover:-translate-y-1 active:scale-95 group">
            <Camera className="h-4 w-4" />
            <span className="hidden md:block">내 세이지 강화 인증하기</span>
          </Button>
        </DialogTrigger>

        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle>명예의 전당 인증 신청</DialogTitle>
            <DialogDescription>
              강화 수치를 확인할 수 있는 스크린샷을 업로드해주세요.
            </DialogDescription>
          </DialogHeader>

          {lastStatus?.status === 'rejected' && (
            <div className="p-3 mb-4 rounded-lg bg-red-50 border border-red-200 text-sm">
              <div className="flex items-center gap-2 mb-1 text-red-600 font-bold">
                <AlertCircle className="size-4" />
                인증이 반려되었습니다
              </div>
              <p className="text-red-800 leading-relaxed">
                사유: {lastStatus.rejection_reason || '상세 사유가 없습니다.'}
              </p>
            </div>
          )}

          <div className="space-y-5 py-2">
            {/* 아이템 종류 & 강화 수치 */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>아이템 종류</Label>
                <Select value={form.itemType} onValueChange={(v) => setForm({ ...form, itemType: v })}>
                  <SelectTrigger className="bg-secondary/50">
                    <SelectValue placeholder="종류 선택" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(ITEM_LABELS).map(([value, label]) => (
                      <SelectItem key={value} value={value}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>강화 수치</Label>
                <Select value={form.level} onValueChange={(v) => setForm({ ...form, level: v })}>
                  <SelectTrigger className="bg-secondary/50">
                    <SelectValue placeholder="강화 단계" />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 16 }, (_, i) => (
                      <SelectItem key={i} value={String(i)}>+{i} 강화</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* 이미지 업로드 영역 (2열) */}
            <div className="grid grid-cols-2 gap-3">
              {/* 인증 스크린샷 (필수) */}
              <div className="space-y-1.5">
                <Label className="text-xs">인증 스크린샷</Label>
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className={`relative h-[140px] rounded-xl border-2 border-dashed transition-all cursor-pointer flex flex-col items-center justify-center overflow-hidden
                    ${previewUrl ? 'border-emerald-500/50 bg-zinc-50' : 'border-zinc-200 hover:border-zinc-300 bg-secondary/30'}`}
                >
                  {previewUrl ? (
                    <>
                      <img src={previewUrl} alt="Preview" className="absolute inset-0 w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
                        <p className="text-white text-xs font-medium">교체</p>
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-muted-foreground select-none px-2 text-center">
                      <ImageUp className="size-6 opacity-40" />
                      <div className="flex flex-col items-center gap-0.5 text-[11px]">
                        <span className="font-medium">클릭하여 선택</span>
                        <span className="flex items-center gap-1 opacity-70">
                          <Clipboard className="size-3" /> Ctrl+V 가능
                        </span>
                      </div>
                    </div>
                  )}
                </div>
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageChange} />
              </div>

              {/* 자유 사진 (선택) */}
              <div className="space-y-1.5">
                <Label className="text-xs">
                  배너에 띄울 사진
                  <span className="ml-1 text-[11px] text-muted-foreground font-normal">(선택)</span>
                </Label>
                <div
                  onClick={() => extraFileInputRef.current?.click()}
                  className={`relative h-[140px] rounded-xl border-2 border-dashed transition-all cursor-pointer flex flex-col items-center justify-center overflow-hidden
                    ${extraPreviewUrl ? 'border-sky-500/50 bg-zinc-50' : 'border-zinc-200 hover:border-zinc-300 bg-secondary/30'}`}
                >
                  {extraPreviewUrl ? (
                    <>
                      <img src={extraPreviewUrl} alt="Extra Preview" className="absolute inset-0 w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
                        <p className="text-white text-xs font-medium">교체</p>
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-muted-foreground select-none px-2 text-center">
                      <ImageUp className="size-6 opacity-30" />
                      <span className="text-[11px] font-medium">클릭하여 선택</span>
                    </div>
                  )}
                </div>
                <input type="file" ref={extraFileInputRef} className="hidden" accept="image/*" onChange={handleExtraImageChange} />
              </div>
            </div>
            <div className="flex gap-2 px-1 text-[11px] text-muted-foreground leading-relaxed">
              <Info className="size-3.5 mt-0.5 shrink-0" />
              <p>미리보기 사진은 잘라져 보일 수 있습니다</p>
            </div>

            {/* 상세 설명 (코멘트) */}
            <div className="space-y-2">
              <Label>한 줄 소감</Label>
              <Textarea
                placeholder="강화 성공 소감이나 한마디를 남겨주세요!"
                value={form.comment}
                onChange={(e) => setForm({ ...form, comment: e.target.value })}
                className="bg-secondary/50 resize-none h-24 text-sm"
                maxLength={100}
              />
            </div>

            {/* 주의 사항 */}
            <div className="flex gap-2 px-1 text-[11px] text-muted-foreground leading-relaxed">
              <Info className="size-3.5 mt-0.5 shrink-0 text-emerald-600" />
              <p>허위 인증샷 업로드 시 명예의 전당 등록이 영구 제한될 수 있습니다.</p>
            </div>
          </div>

          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => handleOpenChange(false)}>취소</Button>
            <Button
              className="bg-zinc-900 text-white hover:bg-zinc-800"
              onClick={handleSubmit}
              disabled={isSubmitting || !form.imageFile}
            >
              {isSubmitting ? "신청 중..." : "인증 신청 완료"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

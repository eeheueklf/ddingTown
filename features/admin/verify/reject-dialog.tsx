'use client';

import { useState } from 'react';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/features/not/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/features/not/ui/select";
import { Button } from "@/features/not/ui/button";
import { Label } from "@/features/not/ui/label";
import { Input } from "@/features/not/ui/input";
import { X } from "lucide-react";

const REJECTION_PRESETS = [
  { id: 'blurry', label: '이미지 불량', detail: '스크린샷의 수치가 흐릿하여 판독이 불가능합니다.' },
  { id: 'mismatch', label: '수치 불일치', detail: '신청하신 레벨과 스크린샷의 강화 수치가 일치하지 않습니다.' },
  { id: 'not_owner', label: '본인 아님', detail: '스크린샷의 캐릭터 닉네임과 계정 정보가 일치하지 않습니다.' },
  { id: 'custom', label: '직접 입력', detail: '' },
];

export function RejectDialog({ onReject }: { onReject: (reason: string) => void }) {
  const [open, setOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string>(REJECTION_PRESETS[0].id);
  const [customReason, setCustomReason] = useState('');

  const handleConfirm = () => {
    const preset = REJECTION_PRESETS.find(p => p.id === selectedId);
    const finalReason = selectedId === 'custom' ? customReason : preset?.detail;
    
    if (!finalReason) return;
    
    onReject(finalReason);
    setOpen(false);
    setCustomReason('');
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="text-red-500 hover:text-red-600">
          <X className="size-4 mr-1" /> 반려
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>인증 반려</DialogTitle>
          <DialogDescription>반려 사유를 선택해주세요. 유저에게 즉시 알림이 전달됩니다.</DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label>반려 사유 선택</Label>
            <Select value={selectedId} onValueChange={setSelectedId}>
              <SelectTrigger>
                <SelectValue placeholder="사유를 선택하세요" />
              </SelectTrigger>
              <SelectContent>
                {REJECTION_PRESETS.map((preset) => (
                  <SelectItem key={preset.id} value={preset.id}>{preset.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedId === 'custom' && (
            <div className="grid gap-2">
              <Label>상세 사유 입력</Label>
              <Input 
                placeholder="직접 사유를 입력해주세요" 
                value={customReason}
                onChange={(e) => setCustomReason(e.target.value)}
              />
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>취소</Button>
          <Button variant="destructive" onClick={handleConfirm}>반려 처리</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
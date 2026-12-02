'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { submitVerification, getMyLatestVerification } from '../service/verificationService';
import { toast } from 'sonner';
import { useUser } from '@/features/_layouts/hooks/useUser';

interface FormState {
  itemType: string;
  level: string;
  comment: string;
  imageFile: File | null;
}

const INITIAL_FORM: FormState = {
  itemType: '',
  level: '0',
  comment: '',
  imageFile: null,
};

export function useVerificationForm() {
  const [open, setOpen] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user } = useUser();

  const resetForm = () => {
    setForm(INITIAL_FORM);
    setPreviewUrl(null);
  };

  const handleOpenChange = (v: boolean) => {
    setOpen(v);
    if (!v) resetForm();
  };

  const { data: lastStatus } = useQuery({
    queryKey: ['my-verification-status', form.itemType],
    queryFn: () => getMyLatestVerification(form.itemType),
    enabled: open && !!form.itemType,
  });

  const applyFile = useCallback((file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      toast.error("파일 크기는 5MB를 초과할 수 없습니다.");
      return;
    }
    setForm(prev => ({ ...prev, imageFile: file }));
    const reader = new FileReader();
    reader.onloadend = () => setPreviewUrl(reader.result as string);
    reader.readAsDataURL(file);
  }, []);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) applyFile(file);
  };

  useEffect(() => {
    if (!open) return;
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) { applyFile(file); break; }
        }
      }
    };
    document.addEventListener('paste', handlePaste);
    return () => document.removeEventListener('paste', handlePaste);
  }, [open, applyFile]);

  const handleSubmit = () => {
    if (!form.itemType || !form.imageFile) return;
    setShowConfirm(true);
  };

  const handleConfirm = async () => {
    if (!form.imageFile) return;
    setShowConfirm(false);
    setIsSubmitting(true);
    try {
      await submitVerification({ ...form, imageFile: form.imageFile });
      setOpen(false);
      resetForm();
    } catch (error) {
      console.error(error);
      toast.error("공유 신청에 실패했습니다. 다시 시도해주세요.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    open,
    showConfirm,
    setShowConfirm,
    isSubmitting,
    previewUrl,
    form,
    setForm,
    fileInputRef,
    handleOpenChange,
    handleImageChange,
    handleSubmit,
    handleConfirm,
    user,
    lastStatus,
  };
}

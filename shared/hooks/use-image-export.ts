"use client";

import { useCallback, useRef, useState } from "react";
import { toBlob, toPng } from "html-to-image";
import { toast } from "sonner";

const IMAGE_OPTIONS = {
  cacheBust: true,
  pixelRatio: 2.5,
  style: { transform: "scale(1)", transformOrigin: "top left" },
};

export type ImageExportState = "save" | "copy" | null;

export function useImageExport<T extends HTMLElement>(name: string) {
  const ref = useRef<T>(null);
  const [exporting, setExporting] = useState<ImageExportState>(null);

  const saveImage = useCallback(async () => {
    if (!ref.current) return;
    setExporting("save");
    try {
      const now = new Date();
      const dateStr = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
      const dataUrl = await toPng(ref.current, IMAGE_OPTIONS);
      const a = document.createElement("a");
      a.download = `${name}_${dateStr}.png`;
      a.href = dataUrl;
      a.click();
      toast.success("이미지가 성공적으로 저장되었습니다!");
    } catch (e) {
      console.error("이미지 저장 실패:", e);
      toast.error("이미지 저장에 실패했습니다. 다시 시도해 주세요.");
    } finally {
      setExporting(null);
    }
  }, [name]);

  const copyImage = useCallback(async () => {
    if (!ref.current) return;
    if (typeof ClipboardItem === "undefined") {
      toast.error("이 브라우저에서는 클립보드 복사가 지원되지 않습니다.");
      return;
    }
    setExporting("copy");
    try {
      const blob = await toBlob(ref.current, IMAGE_OPTIONS);
      if (!blob) throw new Error("Blob 생성 실패");
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      toast.success("이미지가 클립보드에 복사되었습니다!");
    } catch (e) {
      console.error("이미지 복사 실패:", e);
      toast.error("이미지 복사에 실패했습니다. 다시 시도해 주세요.");
    } finally {
      setExporting(null);
    }
  }, []);

  return { ref, exporting, saveImage, copyImage };
}

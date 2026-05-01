import { useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { scanEnhancementLevels, terminateWorker } from "./ocr";

export function useInventoryScanner() {
  useEffect(() => {
    return () => {
      terminateWorker();
    };
  }, []);

  return useMutation({
    mutationFn: (file: File) => scanEnhancementLevels(file),
    onSuccess: (data) => {
      if (data.length > 0) {
        toast.success(`${data.length}개의 강화 아이템을 찾아냈어요!`);
      } else {
        toast.error("강화 수치를 찾지 못했습니다. 이미지를 확인해 주세요.");
      }
    }
  });
}
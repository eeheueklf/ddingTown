import { toBlob } from "html-to-image"
import { toast } from "sonner"

type CaptureOptions = NonNullable<Parameters<typeof toBlob>[1]>;

export const CAPTURE_OPTIONS = {
  cacheBust: true,
  pixelRatio: 2,
  filter: (node: HTMLElement) => !(node instanceof HTMLElement && node.dataset.saveExclude === "true"),
} satisfies CaptureOptions;

export async function copyElementImage(
  el: HTMLElement,
  messages: { success: string; error: string },
  options: CaptureOptions = {},
) {
  if (typeof ClipboardItem === "undefined") {
    toast.error("이 브라우저에서는 클립보드 복사가 지원되지 않습니다.");
    return;
  }
  try {
    const blob = await toBlob(el, { ...CAPTURE_OPTIONS, ...options });
    if (!blob) throw new Error("Blob 생성 실패");
    await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
    toast.success(messages.success);
  } catch (e) {
    console.error("이미지 복사 실패:", e);
    toast.error(messages.error);
  }
}

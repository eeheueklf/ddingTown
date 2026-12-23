import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * 날짜 데이터를 상대적인 시간 표현(방금 전, n분 전 등)으로 변환합니다.
 */
export const TimeService = {
  getTimeAgo: (date: Date | string): string => {
    const now = new Date();
    const diffInMs = now.getTime() - new Date(date).getTime();
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
    const diffInHours = Math.floor(diffInMinutes / 60);

    if (diffInMinutes < 1) return '방금 전';
    if (diffInMinutes < 60) return `${diffInMinutes}분 전`;
    if (diffInHours < 24) return `${diffInHours}시간 전`;
    return `${Math.floor(diffInHours / 24)}일 전`;
  }
};

/**
 * 숫자를 한국인이 읽기 편한 단위(억, 만)로 변환합니다.
 * @param num 변환할 숫자
 * 10만 미만: 1,234 (콤마 포함 숫자)
 * 10만 이상: 10만, 3,600만, 1억 100만 등
 */
export const encodeBase64url = (json: string): string => {
  if (typeof window === 'undefined') throw new Error('encodeBase64url은 브라우저 전용 함수입니다. TextEncoder/btoa는 서버 컨텍스트에서 사용할 수 없습니다.');
  const utf8Bytes = new TextEncoder().encode(json);
  let binary = "";
  utf8Bytes.forEach(b => binary += String.fromCharCode(b));
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
};

export const decodeBase64url = (encoded: string): string => {
  if (typeof window === 'undefined') throw new Error('decodeBase64url은 브라우저 전용 함수입니다. atob/TextDecoder는 서버 컨텍스트에서 사용할 수 없습니다.');
  const padded = encoded.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(padded + "=".repeat((4 - padded.length % 4) % 4));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder().decode(bytes);
};

export function fmtQty(qty: number): string {
  if (qty < 64) return `${qty}개`;
  const sets = Math.floor(qty / 64);
  const rem = qty % 64;
  return rem > 0 ? `${sets}셋 ${rem}개` : `${sets}셋`;
}

export const formatKoreanUnit = (num: number): string => {
  const absNum = Math.abs(num);

  if (absNum < 100000) {
    return num.toLocaleString();
  }

  const eok = Math.floor(absNum / 100000000);
  const man = Math.floor((absNum % 100000000) / 10000);

  let result = '';

  if (eok > 0) {
    result += `${eok}억`;
  }

  if (man > 0) {
    result += eok > 0 ? ` ${man.toLocaleString()}만` : `${man.toLocaleString()}만`;
  }

  return num < 0 ? `-${result}` : result;
};

export function formatNum(n: number): string {
  return Math.round(n).toLocaleString();
}

export function formatGold(g: number): string {
  if (g >= 10000) return `${Math.floor(g / 10000).toLocaleString()}만`;
  if (g >= 1000) return `${Math.floor(g / 1000).toLocaleString()}천`;
  return g.toLocaleString();
}

export function formatSetRest(n: number): string {
  const total = Math.round(n);
  return `${Math.floor(total / 64)}셋/${total % 64}개`;
}

export function formatRelativeTime(isoString: string): string {
  const diff = Date.now() - new Date(isoString).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "방금";
  if (minutes < 60) return `${minutes}분 전`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}시간 전`;
  const days = Math.floor(hours / 24);
  return `${days}일 전`;
}

export function formatDateTime(isoString: string): string {
  const d = new Date(isoString);
  const hhmm = d.toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit", hour12: false });
  return `${String(d.getFullYear()).slice(2)}/${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")} ${hhmm}`;
}

export function isToday(isoString: string): boolean {
  return new Date(isoString).toDateString() === new Date().toDateString();
}

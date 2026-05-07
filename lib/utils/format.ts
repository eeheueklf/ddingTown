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


const ROMAN = [
  [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
] as const;

export function toRoman(n: number): string {
  if (n === 0) return '0';
  let result = '';
  for (const [val, sym] of ROMAN) {
    while (n >= val) { result += sym; n -= val; }
  }
  return result;
}
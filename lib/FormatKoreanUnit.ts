/**
 * 숫자를 한국인이 읽기 편한 단위(억, 천만, 만)로 변환합니다.
 * @param num 변환할 숫자
 */
export const formatKoreanUnit = (num: number): string => {
  const absNum = Math.abs(num);

  if (absNum >= 100000000) {
    return `${(num / 100000000).toFixed(1).replace(/\.0$/, '')}억`;
  }
  if (absNum >= 10000000) {
    // 1,000만 단위를 더 직관적으로 표현 (예: 1.5천만)
    return `${(num / 10000000).toFixed(1).replace(/\.0$/, '')}천만`;
  }
  if (absNum >= 10000) {
    return `${(num / 10000).toFixed(1).replace(/\.0$/, '')}만`;
  }
  
  return ''; 
};
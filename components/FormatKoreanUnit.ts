export const formatKoreanUnit = (num: number) => {
  const absNum = Math.abs(num);
  if (absNum >= 100000000) {
    return `${(num / 100000000).toFixed(1).replace(/\.0$/, '')}억`;
  }
  if (absNum >= 10000000) {
    return `${(num / 10000000).toFixed(1).replace(/\.0$/, '')}천만`;
  }
  if (absNum >= 10000) {
    return `${(num / 10000).toFixed(1).replace(/\.0$/, '')}만`;
  }
  return ''; // 만 단위 미만은 표시 생략 (숫자만으로 충분)
};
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
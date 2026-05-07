import { useState, useEffect } from 'react';

export function useLocalStorage<T>(key: string, initialValue: T) {
  // 1. 초기 렌더링 시에는 항상 initialValue를 사용 (SSR Hydration 에러 방지)
  const [storedValue, setStoredValue] = useState<T>(initialValue);

  // 2. 컴포넌트 마운트 후 로컬스토리지에서 값을 가져와 업데이트
  useEffect(() => {
    try {
      const item = window.localStorage.getItem(key);
      if (item) {
        setStoredValue(JSON.parse(item));
      }
    } catch (error) {
      console.warn('Error reading localStorage', error);
    }
  }, [key]);

  // 3. 값 저장 함수 (함수형 업데이트 완벽 지원)
  const setValue = (value: T | ((val: T) => T)) => {
    try {
      // 전달받은 값이 함수인지 확인하여 이전 상태(storedValue)를 주입
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      
      // React 상태 업데이트
      setStoredValue(valueToStore);
      
      // 브라우저 로컬스토리지 업데이트
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      console.warn('Error setting localStorage', error);
    }
  };

  return [storedValue, setValue] as const;
}
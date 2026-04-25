import { createWorker } from 'tesseract.js';

export const ocrService = {
  async scanImage(file: File): Promise<string> {
    // 한국어와 영어를 동시에 인식하도록 설정
    const worker = await createWorker('kor+eng');
    
    const { data: { text } } = await worker.recognize(file);
    
    // 작업 완료 후 워커 종료 (메모리 관리)
    await worker.terminate();
    
    return text;
  },

  // 텍스트에서 [아이템명, 수량]을 뽑아내는 파싱 로직
  parseInventory(rawText: string) {
    // 딩 타이쿤의 텍스트 패턴에 맞게 정규표현식을 깎아야 합니다.
    // 예: "다이아몬드 곡괭이 x1" 또는 "철 광석 64개"
    const lines = rawText.split('\n');
    return lines.map(line => {
      const match = line.match(/(.+)\s*[x|개]\s*(\d+)/);
      return match ? { name: match[1].trim(), quantity: parseInt(match[2]) } : null;
    }).filter(Boolean);
  }
};
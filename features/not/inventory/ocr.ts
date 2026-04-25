// services/ocr.ts
import { createWorker, Worker } from 'tesseract.js';

let worker: Worker | null = null;

async function getWorker() {
  if (worker) return worker;
  worker = await createWorker('kor+eng'); 
  // 특수 기호와 한글 인식을 돕기 위한 파라미터 설정
  await worker.setParameters({
    tessedit_char_whitelist: '[]+0123456789가-힣 ', 
  });
  return worker;
}
/**
 * 전처리 로직: 작은 강화 수치 글자를 위해 대비를 극한으로 올립니다.
 */
async function preprocessImage(imageFile: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d')!;
        
        // 2배 확대하여 작은 텍스트의 외곽선을 명확히 합니다
        canvas.width = img.width * 2;
        canvas.height = img.height * 2;
        ctx.scale(2, 2);
        
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        for (let i = 0; i < data.length; i += 4) {
          const brightness = (data[i] + data[i + 1] + data[i + 2]) / 3;
          // 검은 배경 반전 및 이진화
          const color = brightness > 160 ? 0 : 255; 
          data[i] = data[i + 1] = data[i + 2] = color;
        }

        ctx.putImageData(imageData, 0, 0);
        resolve(canvas.toDataURL('image/png'));
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(imageFile);
  });
}

// services/ocr.ts

export async function scanEnhancementLevels(imageFile: File) {
  try {
    console.log("1. 파일 수신:", imageFile.name); // 파일이 제대로 들어왔는지 확인

    const processedImage = await preprocessImage(imageFile);
    console.log("2. 전처리 완료 (DataURL 생성됨)"); // 전처리가 멈추지 않았는지 확인

    const activeWorker = await getWorker();
    console.log("3. OCR 워커 준비 완료");

    const { data: { text } } = await activeWorker.recognize(processedImage);
    console.log("4. OCR 원본 텍스트:", `"${text}"`); // 인식된 생 텍스트 확인 (매우 중요!)
    
    const results = parseItemAndEnhancement(text);
    console.log("5. 파싱된 최종 결과:", results);

    return results;
  } catch (error) {
    console.error("!!! OCR 에러 발생:", error);
    return [];
  }
}
// services/ocr.ts 내의 함수 수정

function parseItemAndEnhancement(text: string) {
  const lines = text.split('\n');
  // 정규표현식: [그룹1: 한글이름] ... [+ [그룹2: 숫자] ]
  const regex = /([가-힣\s]+).*\[\+(\d+)\]/;

  return lines.map(line => {
    const match = line.match(regex);
    if (match) {
      return {
        name: match[1].trim(),
        level: parseInt(match[2])
      };
    }
    return null;
  }).filter(Boolean) as { name: string, level: number }[];
}
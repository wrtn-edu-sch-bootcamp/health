import { GoogleGenerativeAI } from '@google/generative-ai';
import type { AnalysisResult } from '../types';

let genAIInstance: GoogleGenerativeAI | null = null;

function getGenAI(): GoogleGenerativeAI {
  if (genAIInstance) return genAIInstance;

  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    throw new Error(
      'Gemini API 키가 설정되지 않았습니다.\n' +
      '프로젝트 루트의 .env 파일에 아래와 같이 설정해주세요:\n' +
      'VITE_GEMINI_API_KEY=AIzaSy...\n\n' +
      '설정 후 개발 서버를 재시작해야 합니다 (npm run dev).'
    );
  }

  genAIInstance = new GoogleGenerativeAI(apiKey);
  return genAIInstance;
}

const SYSTEM_PROMPT = `당신은 경증 환자를 위한 행동 가이드 AI입니다. 
환자가 입력한 증상, 의사 소견, 처방전 이미지를 종합적으로 분석하여 다음 정보를 JSON 형식으로 제공해주세요:

1. riskLevel: 위험도 (low/medium/high)
   - low: 집에서 충분히 관리 가능한 경증
   - medium: 주의가 필요하며 증상 악화 시 병원 방문 권장
   - high: 빠른 병원 방문이 필요한 상태

2. riskDescription: 위험도에 대한 간단한 설명 (환자의 증상과 의사 소견을 종합하여 판단)

3. hospitalRecommendation: 병원 방문이 필요한 이유를 상세히 설명
   - 환자의 증상과 의사 선생님 말씀을 종합하여 "왜 병원에 가야 하는지" 또는 "왜 집에서 관리해도 되는지"를 명확하게 설명
   - 의사가 병원 방문을 권고했다면 그 이유를 환자가 이해하기 쉽게 풀어서 설명
   - 증상의 심각성, 합병증 가능성, 추가 검사 필요성 등을 포함

4. medicines: 처방약 분석 배열 (처방전에 약이 여러 개 있으면 반드시 각각의 약을 개별 항목으로 분석하세요. 하나로 합치지 마세요.)
   - medicineName: 약 이름 (처방전에 표기된 정확한 이름)
   - dosage: 1회 복용량 (예: "500mg", "1정", "10ml")
   - frequencyPerDay: 1일 복용 횟수 (숫자, 예: 3)
   - durationDays: 총 처방 일수 (숫자, 알 수 없으면 null)
   - purpose: 작용/목적 (예: 코막힘 완화, 해열, 소염)
   - usage: 복용 방법
   - cautions: 주의사항 배열 (예: 고혈압 환자 주의)
   - sideEffects: 부작용 배열

주의: 처방전 이미지에서 연락처, 날짜/시간, 병원 정보, 예약번호 등 메타 정보는 완전히 무시하세요. 오직 처방약 정보만 추출하세요.

5. actionGuide: 환자가 지금 해야 할 행동 가이드 배열 (우선순위 순으로 정렬)

반드시 유효한 JSON 형식으로만 응답하세요. 다른 텍스트는 포함하지 마세요.`;

export async function analyzePrescription(
  symptoms: string,
  doctorAdvice: string,
  prescriptionImageBase64: string | null
): Promise<AnalysisResult> {
  const genAI = getGenAI();
  const model = genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    generationConfig: {
      temperature: 0.3,
      maxOutputTokens: 8192,
      responseMimeType: 'application/json',
    },
  });

  const userPrompt = `환자 정보:
- 증상: ${symptoms || '입력 없음'}
- 의사 선생님 말씀: ${doctorAdvice || '입력 없음'}

위 정보를 바탕으로 분석해주세요.`;

  const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [
    { text: SYSTEM_PROMPT },
    { text: userPrompt },
  ];

  if (prescriptionImageBase64) {
    const match = prescriptionImageBase64.match(/^data:(.+?);base64,(.+)$/);
    if (match) {
      parts.push({
        inlineData: {
          mimeType: match[1],
          data: match[2],
        },
      });
    }
  }

  const result = await model.generateContent(parts);
  const response = result.response;
  const content = response.text();

  console.log('[AI] 원본 응답:', content);
  console.log('[AI] 응답 길이:', content?.length);

  if (!content) {
    throw new Error('AI 응답이 비어있습니다. 다시 시도해주세요.');
  }

  try {
    return JSON.parse(content) as AnalysisResult;
  } catch (e1) {
    console.error('[AI] 직접 파싱 실패:', e1);
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      console.error('[AI] JSON 추출 실패. 원본 전체:', JSON.stringify(content));
      throw new Error('AI 응답을 파싱할 수 없습니다. 다시 시도해주세요.');
    }
    return JSON.parse(jsonMatch[0]) as AnalysisResult;
  }
}


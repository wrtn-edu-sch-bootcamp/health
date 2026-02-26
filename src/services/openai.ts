import OpenAI from 'openai';

const getOpenAIClient = () => {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
  if (!apiKey) return null;
  return new OpenAI({
    apiKey,
    dangerouslyAllowBrowser: true,
  });
};

export interface MedicineAnalysis {
  medicineName: string;
  purpose: string;
  usage: string;
  cautions: string[];
  sideEffects: string[];
}

export interface AnalysisResult {
  riskLevel: 'low' | 'medium' | 'high';
  riskDescription: string;
  hospitalRecommendation: string;
  medicines: MedicineAnalysis[];
  actionGuide: string[];
}

export async function analyzePrescription(
  symptoms: string,
  doctorAdvice: string,
  prescriptionImageBase64: string | null
): Promise<AnalysisResult> {
  const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
    {
      role: 'system',
      content: `당신은 경증 환자를 위한 행동 가이드 AI입니다. 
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

4. medicines: 처방약 분석 배열
   - medicineName: 약 이름
   - purpose: 작용/목적 (예: 코막힘 완화, 해열, 소염)
   - usage: 복용 방법
   - cautions: 주의사항 배열 (예: 고혈압 환자 주의)
   - sideEffects: 부작용 배열

5. actionGuide: 환자가 지금 해야 할 행동 가이드 배열 (우선순위 순으로 정렬)

반드시 유효한 JSON 형식으로만 응답하세요. 다른 텍스트는 포함하지 마세요.`
    }
  ];

  const userContent: OpenAI.Chat.Completions.ChatCompletionContentPart[] = [
    {
      type: 'text',
      text: `환자 정보:
- 증상: ${symptoms || '입력 없음'}
- 의사 선생님 말씀: ${doctorAdvice || '입력 없음'}

위 정보를 바탕으로 분석해주세요.`
    }
  ];

  if (prescriptionImageBase64) {
    userContent.push({
      type: 'image_url',
      image_url: {
        url: prescriptionImageBase64,
        detail: 'high'
      }
    });
  }

  messages.push({
    role: 'user',
    content: userContent
  });

  const openai = getOpenAIClient();
  if (!openai) {
    throw new Error('OpenAI API 키가 설정되지 않았습니다.');
  }

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages,
    max_tokens: 2000,
    temperature: 0.3,
  });

  const content = response.choices[0]?.message?.content || '';
  
  try {
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]) as AnalysisResult;
    }
    throw new Error('JSON 파싱 실패');
  } catch {
    return {
      riskLevel: 'low',
      riskDescription: '분석 결과를 처리하는 중 오류가 발생했습니다.',
      hospitalRecommendation: '정확한 분석을 위해 다시 시도해주세요.',
      medicines: [],
      actionGuide: ['입력 정보를 확인하고 다시 시도해주세요.']
    };
  }
}

export async function imageToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

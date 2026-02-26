import type {
  AnalysisResult,
  AnalysisApiResponse,
  CheckResult,
  MedicineAnalysis,
} from '../types';

// ─── 개별 약 mock 데이터 ───

const mockMedicines: Record<string, MedicineAnalysis> = {
  tylenol: {
    medicineName: '타이레놀8시간이알서방정 (아세트아미노펜)',
    dosage: '1정 (650mg)',
    frequencyPerDay: 3,
    durationDays: 5,
    purpose: '해열 및 진통',
    usage: '1일 3회, 1회 1정, 4~6시간 간격으로 식후 복용',
    cautions: ['간 질환 환자 주의', '알코올 섭취 시 간 손상 위험 증가', '1일 최대 4g 초과 금지'],
    sideEffects: ['구역감', '발진', '간 기능 이상 (과량 복용 시)'],
    conflictWarning: null,
    severity: 'mild',
    category: 'painkiller',
    tags: ['해열', '진통', '일반의약품'],
    description: '아세트아미노펜 성분의 서방형 해열진통제로, 8시간 동안 지속적으로 약효가 유지됩니다.',
  },
  brufen: {
    medicineName: '부루펜정 200mg (이부프로펜)',
    dosage: '1정 (200mg)',
    frequencyPerDay: 3,
    durationDays: 5,
    purpose: '소염 및 진통',
    usage: '1일 3회, 1회 1정, 식후 즉시 복용',
    cautions: ['위장 장애 환자 주의', '신장 기능 저하 환자 감량 필요', '아스피린 과민 환자 금기'],
    sideEffects: ['위장 불편감', '소화불량', '두통', '어지러움'],
    conflictWarning: '위장 질환이 있는 경우 위출혈 위험이 증가할 수 있습니다.',
    severity: 'moderate',
    category: 'anti-inflammatory',
    tags: ['소염', '진통', 'NSAIDs'],
    description: '비스테로이드성 소염진통제(NSAIDs)로, 염증과 통증을 동시에 완화합니다.',
  },
  cimetidine: {
    medicineName: '시티딘정 200mg (시메티딘)',
    dosage: '1정 (200mg)',
    frequencyPerDay: 3,
    durationDays: 7,
    purpose: '위산 분비 억제 및 위장 보호',
    usage: '1일 3회, 1회 1정, 식사 직후 복용',
    cautions: ['장기 복용 시 정기 검진 필요', '다른 약물과 상호작용 주의'],
    sideEffects: ['설사', '두통', '어지러움', '근육통'],
    conflictWarning: null,
    severity: 'mild',
    category: 'antacid',
    tags: ['위장약', 'H2차단제'],
    description: 'H2 수용체 길항제로, 위산 분비를 억제하여 위장을 보호합니다.',
  },
  pseudoephedrine: {
    medicineName: '슈도에바스트서방캡슐 (슈도에페드린)',
    dosage: '1캡슐 (120mg)',
    frequencyPerDay: 2,
    durationDays: 5,
    purpose: '코막힘 완화',
    usage: '1일 2회, 1회 1캡슐, 식후 복용 (씹지 말고 삼킬 것)',
    cautions: ['고혈압 환자 주의', '심장질환 환자 복용 전 상담 필요', '불면 유발 가능 — 취침 전 복용 피할 것'],
    sideEffects: ['두통', '불면', '심박수 증가', '구강 건조'],
    conflictWarning: '고혈압 환자는 혈압 상승 위험이 있어 반드시 의사와 상담 후 복용하세요.',
    severity: 'moderate',
    category: 'decongestant',
    tags: ['코막힘', '비충혈제거제'],
    description: '비충혈제거제로, 코 점막의 혈관을 수축시켜 코막힘을 완화합니다.',
  },
  clarithromycin: {
    medicineName: '클래리스로마이신정 250mg',
    dosage: '1정 (250mg)',
    frequencyPerDay: 2,
    durationDays: 7,
    purpose: '세균 감염 치료 (항생제)',
    usage: '1일 2회, 1회 1정, 12시간 간격으로 식후 복용 (처방 기간 끝까지 복용)',
    cautions: ['신장 기능 저하 환자 용량 조절 필요', '다른 약물과 상호작용 주의', '임의 중단 시 내성균 발생 위험'],
    sideEffects: ['설사', '복통', '미각 변화', '구역감'],
    conflictWarning: '만성질환 약물과 상호작용 가능성이 있으니 약사와 상담하세요.',
    severity: 'severe',
    category: 'antibiotic',
    tags: ['항생제', '마크로라이드계'],
    description: '마크로라이드계 항생제로, 호흡기 및 피부 감염 등 다양한 세균 감염에 사용됩니다.',
  },
};

// ─── 시나리오별 분석 결과 ───

export const mockAnalysisResults: Record<string, AnalysisResult> = {
  /** 🟢 경증 — 자가 관리 가능 */
  low: {
    riskLevel: 'low',
    riskDescription: '가벼운 감기 증상으로, 집에서 충분히 관리할 수 있는 상태입니다.',
    hospitalRecommendation:
      '현재 증상은 일반적인 감기로 판단됩니다. 충분한 휴식과 수분 섭취만으로도 자연 회복이 가능합니다. 다만 증상이 3일 이상 지속되거나 38.5도 이상의 고열이 발생하면 약국 또는 병원 방문을 권장합니다.',
    medicines: [
      mockMedicines.tylenol,
    ],
    actionGuide: [
      '집에서 충분히 휴식을 취하세요.',
      '수분을 충분히 섭취하세요.',
      '증상 변화를 관찰하며 기록해두세요.',
    ],
  },

  /** 🟡 중등도 — 약국 상담 권장 */
  medium: {
    riskLevel: 'medium',
    riskDescription: '고열과 코막힘이 동반되어 약국 상담이 필요한 상태입니다.',
    hospitalRecommendation:
      '38도 이상의 열과 코막힘이 2일 이상 지속되고 있습니다. 현재 상태에서는 약국에서 약사와 상담 후 적절한 일반의약품을 복용하는 것이 권장됩니다. 약 복용 후에도 3일 이내에 호전이 없으면 병원 방문을 고려하세요.',
    medicines: [
      mockMedicines.tylenol,
      mockMedicines.pseudoephedrine,
      mockMedicines.cimetidine,
    ],
    actionGuide: [
      '가까운 약국을 방문하여 약사와 상담하세요.',
      '현재 복용 중인 약이 있다면 약사에게 반드시 알려주세요.',
      '약 복용 후 경과를 관찰하세요.',
    ],
  },

  /** 🔴 고위험 — 병원 방문 권장 */
  high: {
    riskLevel: 'high',
    riskDescription: '고열이 3일 이상 지속되고 만성질환을 보유하고 있어 병원 방문이 필요합니다.',
    hospitalRecommendation:
      '고열이 3일 이상 지속되면 세균성 감염 가능성이 있습니다. 특히 만성질환이 있는 경우 합병증 위험이 증가할 수 있어 대면 진찰이 필요합니다. 의사 선생님의 직접적인 검진을 통해 정확한 원인을 파악하고 적절한 치료를 받으시는 것이 안전합니다.',
    medicines: [
      mockMedicines.tylenol,
      mockMedicines.brufen,
      mockMedicines.clarithromycin,
      mockMedicines.pseudoephedrine,
      mockMedicines.cimetidine,
    ],
    actionGuide: [
      '가까운 병원에 방문하여 대면 진찰을 받으세요.',
      '처방약 복용 전 기저질환 관련 주의사항을 확인하세요.',
      '증상이 급격히 악화되면 응급실을 방문하세요.',
    ],
  },
};

// ─── 시나리오별 체크 결과 ───

export const mockCheckResults: Record<string, CheckResult> = {
  low: {
    totalScore: 1,
    riskLevel: 'low',
    answers: { 1: false, 2: false, 3: false, 4: false, 5: false, 6: true, 7: false },
  },
  medium: {
    totalScore: 3,
    riskLevel: 'medium',
    answers: { 1: false, 2: false, 3: false, 4: true, 5: true, 6: true, 7: false },
  },
  high: {
    totalScore: 7,
    riskLevel: 'high',
    answers: { 1: true, 2: false, 3: false, 4: true, 5: true, 6: true, 7: true },
  },
};

// ─── API 응답 래퍼 헬퍼 ───

function createMockApiResponse(scenario: 'low' | 'medium' | 'high'): AnalysisApiResponse {
  return {
    success: true,
    data: mockAnalysisResults[scenario],
    message: '분석이 완료되었습니다.',
    timestamp: new Date().toISOString(),
    requestId: `mock-${scenario}-${Date.now()}`,
  };
}

export const mockErrorResponse: AnalysisApiResponse = {
  success: false,
  data: null,
  message: '분석 중 오류가 발생했습니다. 다시 시도해주세요.',
  timestamp: new Date().toISOString(),
  requestId: `mock-error-${Date.now()}`,
};

// ─── Export: 시나리오별 전체 API 응답 ───

export const mockApiResponses = {
  low: createMockApiResponse('low'),
  medium: createMockApiResponse('medium'),
  high: createMockApiResponse('high'),
  error: mockErrorResponse,
};

// ─── 기본 export (개발 중 가장 많이 쓸 시나리오) ───

export const DEFAULT_MOCK_SCENARIO = 'high' as const;

export function getMockData(scenario: 'low' | 'medium' | 'high' = DEFAULT_MOCK_SCENARIO) {
  return {
    checkResult: mockCheckResults[scenario],
    analysisResult: mockAnalysisResults[scenario],
    apiResponse: mockApiResponses[scenario],
  };
}

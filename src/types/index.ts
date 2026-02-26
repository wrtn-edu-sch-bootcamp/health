// ─── 핵심 분기 기준: riskLevel 하나로 UI 전체를 결정 ───

export type RiskLevel = 'low' | 'medium' | 'high';

export type MedicineSeverity = 'mild' | 'moderate' | 'severe';
export type MedicineCategory =
  | 'painkiller' | 'antibiotic' | 'anti-inflammatory'
  | 'decongestant' | 'antacid' | 'antihistamine' | 'other';

// ─── 처방약 분석 모델 ───

export interface MedicineAnalysis {
  medicineName: string;
  dosage: string;
  frequencyPerDay: number;
  durationDays: number | null;
  purpose: string;
  usage: string;
  cautions: string[];
  sideEffects: string[];
  conflictWarning?: string | null;
  severity?: MedicineSeverity;
  category?: MedicineCategory;
  tags?: string[];
  description?: string | null;
}

// ─── AI 분석 결과 모델 ───

export interface AnalysisResult {
  riskLevel: RiskLevel;
  riskDescription: string;
  hospitalRecommendation: string;
  medicines: MedicineAnalysis[];
  actionGuide: string[];
}

// ─── 위험도 체크 결과 모델 ───

export interface CheckResult {
  answers: Record<number, boolean | null>;
  totalScore: number;
  riskLevel: RiskLevel;
}

// ─── API 응답 래퍼 ───

export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  message: string;
  timestamp: string;
  requestId: string;
}

export interface AnalysisRequest {
  symptoms: string;
  doctorAdvice: string;
  prescriptionImageBase64: string | null;
  checkResult: CheckResult;
}

export type AnalysisApiResponse = ApiResponse<AnalysisResult>;

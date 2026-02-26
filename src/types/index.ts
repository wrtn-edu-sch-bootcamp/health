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

export type RiskCategory = 'self-care' | 'pharmacy' | 'hospital';

export interface CheckResult {
  answers: Record<number, boolean | null>;
  totalScore: number;
  riskCategory: RiskCategory;
}

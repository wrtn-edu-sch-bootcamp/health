import type { RiskLevel } from '../types';

export interface RiskConfig {
  label: string;
  description: string;
  bg: string;
  border: string;
  text: string;
  badgeBg: string;
  icon: string;
  actionGuide: string[];
}

export const RISK_CONFIG: Record<RiskLevel, RiskConfig> = {
  low: {
    label: '자가 관리 가능',
    description: '현재 상태는 집에서 충분히 관리할 수 있습니다.',
    bg: 'bg-green-50',
    border: 'border-green-200',
    text: 'text-green-800',
    badgeBg: 'bg-green-200 text-green-800',
    icon: '🟢',
    actionGuide: [
      '집에서 충분히 휴식을 취하세요.',
      '수분을 충분히 섭취하고 균형 잡힌 식사를 하세요.',
      '증상의 변화를 관찰하며 기록해두세요.',
      '증상이 3일 이상 지속되거나 악화되면 약국 또는 병원을 방문하세요.',
    ],
  },
  medium: {
    label: '약국 상담 권장',
    description: '가까운 약국에서 약사와 상담하는 것을 권장합니다.',
    bg: 'bg-yellow-50',
    border: 'border-yellow-200',
    text: 'text-yellow-800',
    badgeBg: 'bg-yellow-200 text-yellow-800',
    icon: '🟡',
    actionGuide: [
      '가까운 약국을 방문하여 약사와 증상을 상담하세요.',
      '현재 복용 중인 약이 있다면 약사에게 반드시 알려주세요.',
      '약사가 권장하는 일반의약품을 복용하고 경과를 관찰하세요.',
      '약 복용 후에도 증상이 호전되지 않으면 병원 방문을 고려하세요.',
    ],
  },
  high: {
    label: '병원 방문 권장',
    description: '현재 상태는 병원 방문이 권장됩니다.',
    bg: 'bg-red-50',
    border: 'border-red-200',
    text: 'text-red-800',
    badgeBg: 'bg-red-200 text-red-800',
    icon: '🔴',
    actionGuide: [
      '가까운 병원에 방문하여 대면 진찰을 받으세요.',
      '처방약이 있다면 복용 전 기저질환 관련 주의사항을 확인하세요.',
      '현재 증상과 복용 중인 약 목록을 정리하여 의사에게 전달하세요.',
      '증상이 급격히 악화되면 응급실을 방문하세요.',
    ],
  },
};

export function getRiskConfig(level: RiskLevel): RiskConfig {
  return RISK_CONFIG[level];
}

export function scoreToRiskLevel(score: number): RiskLevel {
  if (score <= 1) return 'low';
  if (score <= 3) return 'medium';
  return 'high';
}

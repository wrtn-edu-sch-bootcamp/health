import { useLocation, useNavigate } from 'react-router-dom';

interface MedicineAnalysis {
  medicineName: string;
  purpose: string;
  usage: string;
  cautions: string[];
  sideEffects: string[];
  conflictWarning?: string;
}

interface AnalysisResult {
  riskLevel: 'low' | 'medium' | 'high';
  riskDescription: string;
  hospitalRecommendation: string;
  medicines: MedicineAnalysis[];
  actionGuide: string[];
}

type RiskCategory = 'self-care' | 'pharmacy' | 'hospital';

interface CheckResult {
  answers: Record<number, boolean | null>;
  totalScore: number;
  riskCategory: RiskCategory;
}

const riskConfig: Record<RiskCategory, {
  label: string;
  action: string;
  bg: string;
  border: string;
  text: string;
  icon: string;
}> = {
  'self-care': {
    label: '자가 관리 가능',
    action: '현재 상태는 집에서 충분히 관리할 수 있습니다.',
    bg: 'bg-green-50',
    border: 'border-green-200',
    text: 'text-green-800',
    icon: '🟢',
  },
  'pharmacy': {
    label: '약국 상담 권장',
    action: '가까운 약국에서 약사와 상담하는 것을 권장합니다.',
    bg: 'bg-yellow-50',
    border: 'border-yellow-200',
    text: 'text-yellow-800',
    icon: '🟡',
  },
  'hospital': {
    label: '병원 방문 권장',
    action: '현재 상태는 병원 방문이 권장됩니다.',
    bg: 'bg-red-50',
    border: 'border-red-200',
    text: 'text-red-800',
    icon: '🔴',
  },
};

const fallbackData = {
  checkResult: {
    totalScore: 5,
    riskCategory: 'hospital' as RiskCategory,
    answers: {},
  },
  analysisResult: {
    riskLevel: 'high' as const,
    riskDescription: '고열이 3일 이상 지속되고 만성질환을 보유하고 있어 주의가 필요합니다.',
    hospitalRecommendation:
      '고열이 3일 이상 지속되면 세균성 감염 가능성이 있습니다. 특히 만성질환이 있는 경우 합병증 위험이 증가할 수 있어 대면 진찰이 필요합니다. 의사 선생님의 직접적인 검진을 통해 정확한 원인을 파악하고 적절한 치료를 받으시는 것이 안전합니다.',
    medicines: [
      {
        medicineName: '슈도에바스트서방캡슐',
        purpose: '코막힘 완화',
        usage: '1일 2회, 식후 복용',
        cautions: ['고혈압 환자 주의', '심장질환 환자 복용 전 상담 필요'],
        sideEffects: ['두통', '불면', '심박수 증가'],
        conflictWarning: '고혈압 환자는 혈압 상승 위험이 있어 주의가 필요합니다.',
      },
    ],
    actionGuide: [
      '가까운 병원에 방문하여 대면 진찰을 받으세요.',
      '처방약 복용 전 기저질환 관련 주의사항을 확인하세요.',
      '38.5도 이상 고열이 지속되면 해열제를 복용하고 수분을 충분히 섭취하세요.',
      '증상이 급격히 악화되면 응급실을 방문하세요.',
    ],
  },
};

export default function ResultPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const checkResult: CheckResult = location.state?.checkResult ?? fallbackData.checkResult;
  const analysisResult: AnalysisResult | null = location.state?.analysisResult ?? fallbackData.analysisResult;

  const risk = riskConfig[checkResult.riskCategory];

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <div className="max-w-md mx-auto px-5 py-4">
        {/* Header */}
        <header className="mb-4">
          <button
            onClick={() => navigate('/check')}
            className="flex items-center text-gray-600 hover:text-gray-900 transition-colors mb-2"
          >
            <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            <span className="text-sm">이전 단계</span>
          </button>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-medium text-blue-600 bg-blue-100 px-2 py-0.5 rounded-full">
              Step 3
            </span>
          </div>
          <h1 className="text-lg font-bold text-gray-900">
            행동 가이드 결과
          </h1>
          <p className="text-gray-600 text-sm mt-1">
            지금 무엇을 해야 하는지 안내해드립니다
          </p>
        </header>

        {/* 1. 위험도 레벨 표시 */}
        <section className={`rounded-xl p-5 mb-4 border ${risk.bg} ${risk.border}`}>
          <div className="flex items-center gap-3 mb-3">
            <span className="text-2xl">{risk.icon}</span>
            <h2 className={`text-lg font-bold ${risk.text}`}>{risk.label}</h2>
          </div>
          <p className={`text-sm font-medium ${risk.text}`}>
            {risk.action}
          </p>
        </section>

        {/* 2. 병원 권고 이유 설명 */}
        {analysisResult && (
          <section className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 mb-4">
            <div className="flex items-center gap-2 mb-3">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h2 className="font-semibold text-gray-900">왜 이런 판단이 나왔나요?</h2>
            </div>
            <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">
              {analysisResult.hospitalRecommendation}
            </p>
          </section>
        )}

        {/* 3. 처방약 해석 + 기저질환 충돌 */}
        {analysisResult && analysisResult.medicines.length > 0 && (
          <section className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 mb-4">
            <div className="flex items-center gap-2 mb-4">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <h2 className="font-semibold text-gray-900">처방약 해석</h2>
            </div>
            <div className="space-y-4">
              {analysisResult.medicines.map((med, idx) => (
                <div key={idx} className="bg-blue-50 rounded-lg p-4">
                  <h3 className="font-bold text-blue-900 text-sm mb-3">
                    {med.medicineName}
                  </h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex gap-3">
                      <span className="text-blue-600 font-medium min-w-[60px]">목적</span>
                      <span className="text-gray-700">{med.purpose}</span>
                    </div>
                    <div className="flex gap-3">
                      <span className="text-blue-600 font-medium min-w-[60px]">복용법</span>
                      <span className="text-gray-700">{med.usage}</span>
                    </div>
                    {med.cautions.length > 0 && (
                      <div className="flex gap-3">
                        <span className="text-orange-600 font-medium min-w-[60px]">주의</span>
                        <span className="text-gray-700">{med.cautions.join(', ')}</span>
                      </div>
                    )}
                    {med.sideEffects.length > 0 && (
                      <div className="flex gap-3">
                        <span className="text-gray-500 font-medium min-w-[60px]">부작용</span>
                        <span className="text-gray-700">{med.sideEffects.join(', ')}</span>
                      </div>
                    )}
                  </div>

                  {/* 기저질환 충돌 경고 */}
                  {med.conflictWarning && (
                    <div className="mt-3 bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-2">
                      <svg className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                      <p className="text-sm text-red-700 font-medium">
                        {med.conflictWarning}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 행동 가이드 */}
        {analysisResult && analysisResult.actionGuide.length > 0 && (
          <section className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 mb-6">
            <div className="flex items-center gap-2 mb-3">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
              <h2 className="font-semibold text-gray-900">지금 해야 할 행동</h2>
            </div>
            <ul className="space-y-2.5">
              {analysisResult.actionGuide.map((action, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm text-gray-700">
                  <span className="flex-shrink-0 w-5 h-5 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-bold mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed">{action}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Footer */}
        <div className="pb-6">
          <button
            onClick={() => navigate('/')}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-xl shadow-lg shadow-blue-600/30 transition-all duration-200 active:scale-[0.98]"
          >
            처음으로 돌아가기
          </button>
          <p className="text-center text-xs text-gray-400 mt-3">
            본 결과는 행동 결정 보조 목적이며 의료 진단을 대체하지 않습니다
          </p>
        </div>
      </div>
    </div>
  );
}

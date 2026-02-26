import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import type { AnalysisResult, CheckResult, MedicineAnalysis } from '../types';
import { getRiskConfig } from '../config/risk';
import { analyzePrescription } from '../services/ai';
import MedicineCard from '../components/MedicineCard';

const DEFAULT_CHECK: CheckResult = { totalScore: 0, riskLevel: 'low', answers: {} };

export default function ResultPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const checkResult: CheckResult = location.state?.checkResult ?? DEFAULT_CHECK;
  const inputData = location.state?.inputData as {
    symptoms: string;
    doctorAdvice: string;
    imageBase64: string | null;
  } | undefined;

  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ─── 핵심: riskLevel 하나로 모든 UI를 결정 ───
  const riskLevel = analysisResult?.riskLevel ?? checkResult.riskLevel;
  const risk = getRiskConfig(riskLevel);
  const drugs: MedicineAnalysis[] = analysisResult?.medicines ?? [];
  const recommendation = analysisResult?.hospitalRecommendation ?? risk.description;

  // ─── API 호출 ───
  useEffect(() => {
    if (!inputData) return;

    let cancelled = false;
    const fetchAnalysis = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await analyzePrescription(
          inputData.symptoms,
          inputData.doctorAdvice,
          inputData.imageBase64,
        );
        if (!cancelled) setAnalysisResult(result);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'AI 분석 중 오류가 발생했습니다.');
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    fetchAnalysis();
    return () => { cancelled = true; };
  }, [inputData]);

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
          <h1 className="text-lg font-bold text-gray-900">행동 가이드 결과</h1>
          <p className="text-gray-600 text-sm mt-1">지금 무엇을 해야 하는지 안내해드립니다</p>
        </header>

        {/* 1. 위험도 레벨 배너 — riskLevel 기준 */}
        <section className={`rounded-xl p-5 mb-4 border ${risk.bg} ${risk.border}`}>
          <div className="flex items-center gap-3 mb-3">
            <span className="text-2xl">{risk.icon}</span>
            <h2 className={`text-lg font-bold ${risk.text}`}>{risk.label}</h2>
          </div>
          <p className={`text-sm font-medium ${risk.text}`}>{risk.description}</p>
        </section>

        {/* 2. 로딩 */}
        {isLoading && (
          <section className="bg-white rounded-xl p-8 shadow-sm border border-gray-100 mb-4 text-center">
            <div className="animate-spin w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full mx-auto mb-3" />
            <p className="text-sm font-medium text-gray-700">AI가 처방전을 분석하고 있습니다...</p>
            <p className="text-xs text-gray-400 mt-1">최대 30초 정도 소요될 수 있습니다</p>
          </section>
        )}

        {/* 2-1. 에러 */}
        {error && (
          <section className="bg-red-50 rounded-xl p-5 border border-red-200 mb-4">
            <div className="flex items-center gap-2 mb-2">
              <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <h2 className="font-semibold text-red-800">분석 오류</h2>
            </div>
            <p className="text-sm text-red-700 mb-3">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="text-sm font-medium text-red-700 underline hover:text-red-900"
            >
              다시 시도하기
            </button>
          </section>
        )}

        {/* 3. 판단 근거 — riskLevel 기준 fallback */}
        {!isLoading && (
          <section className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 mb-4">
            <div className="flex items-center gap-2 mb-3">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h2 className="font-semibold text-gray-900">왜 이런 판단이 나왔나요?</h2>
            </div>
            <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">
              {recommendation}
            </p>
            <p className="text-xs text-gray-400 mt-2">
              위험도 점수: {checkResult.totalScore}점
            </p>
          </section>
        )}

        {/* 4. 처방약 카드 — drugs 배열을 map()으로 순회 */}
        {!isLoading && drugs.length > 0 && (
          <section className="mb-4">
            <div className="flex items-center gap-2 mb-3">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <h2 className="font-semibold text-gray-900">
                처방약 해석
                <span className="ml-2 text-xs font-normal text-gray-500">총 {drugs.length}개</span>
              </h2>
            </div>
            <div className="space-y-3">
              {drugs.map((med, idx) => (
                <MedicineCard key={idx} medicine={med} index={idx} />
              ))}
            </div>
          </section>
        )}

        {/* 5. 행동 가이드 — riskLevel 기준 자동 분기 */}
        {!isLoading && (
          <section className={`rounded-xl p-5 border mb-6 ${risk.bg} ${risk.border}`}>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-lg">{risk.icon}</span>
              <h2 className={`font-semibold ${risk.text}`}>지금 해야 할 행동</h2>
            </div>
            <ul className="space-y-2.5">
              {risk.actionGuide.map((action, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm text-gray-700">
                  <span className={`flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold mt-0.5 ${risk.badgeBg}`}>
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

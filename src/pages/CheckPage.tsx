import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

type RiskCategory = 'self-care' | 'pharmacy' | 'hospital';

interface CheckResult {
  answers: Record<number, boolean | null>;
  totalScore: number;
  riskCategory: RiskCategory;
}

const questions = [
  { id: 1, text: '호흡곤란이 있나요?', score: 3 },
  { id: 2, text: '의식 저하/실신 느낌이 있나요?', score: 3 },
  { id: 3, text: '가슴 통증이 있나요?', score: 3 },
  { id: 4, text: '38.5도 이상 고열이 있나요?', score: 1 },
  { id: 5, text: '증상이 3일 이상 지속되나요?', score: 1 },
  { id: 6, text: '통증/증상이 점점 심해지나요?', score: 1 },
  { id: 7, text: '만성질환이 있나요?', score: 1, isWeight: true },
];

function calculateRiskCategory(score: number): RiskCategory {
  if (score <= 1) return 'self-care';
  if (score <= 3) return 'pharmacy';
  return 'hospital';
}

export default function CheckPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const previousData = location.state;

  const [answers, setAnswers] = useState<Record<number, boolean | null>>(
    questions.reduce((acc, q) => ({ ...acc, [q.id]: null }), {})
  );

  const handleAnswer = (questionId: number, answer: boolean) => {
    setAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  const calculateScore = (): number => {
    let score = 0;
    const hasChronicDisease = answers[7] === true;

    questions.forEach(q => {
      if (answers[q.id] === true) {
        if (q.isWeight) {
          score += q.score;
        } else {
          const weightedScore = hasChronicDisease && !q.isWeight ? q.score * 1.5 : q.score;
          score += weightedScore;
        }
      }
    });

    return Math.round(score);
  };

  const allAnswered = Object.values(answers).every(a => a !== null);

  const handleSubmit = () => {
    const totalScore = calculateScore();
    const riskCategory = calculateRiskCategory(totalScore);

    const checkResult: CheckResult = {
      answers,
      totalScore,
      riskCategory,
    };

    console.log('=== 위험도 체크 결과 ===');
    console.log('답변:', answers);
    console.log('총점:', totalScore);
    console.log('위험 카테고리:', riskCategory);
    console.log('권장 조치:', 
      riskCategory === 'self-care' ? '자가 관리' :
      riskCategory === 'pharmacy' ? '약국 상담' : '병원 권장'
    );

    navigate('/result', { 
      state: { 
        ...previousData,
        checkResult 
      } 
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <div className="max-w-md mx-auto px-5 py-4">
        {/* Header */}
        <header className="mb-4">
          <button
            onClick={() => navigate('/input')}
            className="flex items-center text-gray-600 hover:text-gray-900 transition-colors mb-2"
          >
            <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            <span className="text-sm">이전 단계</span>
          </button>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-medium text-blue-600 bg-blue-100 px-2 py-0.5 rounded-full">
              Step 2
            </span>
          </div>
          <h1 className="text-lg font-bold text-gray-900">
            핵심 7문항 위험도 체크
          </h1>
          <p className="text-gray-600 text-sm mt-1">
            현재 상태를 확인하기 위해 O/X로 답해주세요
          </p>
        </header>

        {/* Questions */}
        <div className="space-y-3 mb-6">
          {questions.map((question, index) => (
            <div
              key={question.id}
              className="bg-white rounded-xl p-4 shadow-sm border border-gray-100"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <span className="text-xs text-gray-400 font-medium">Q{index + 1}</span>
                  <p className="text-sm font-medium text-gray-900 mt-0.5">
                    {question.text}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleAnswer(question.id, true)}
                    className={`w-12 h-12 rounded-full font-bold text-lg transition-all duration-200 ${
                      answers[question.id] === true
                        ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30 scale-105'
                        : 'bg-gray-100 text-gray-400 hover:bg-blue-100 hover:text-blue-600'
                    }`}
                  >
                    O
                  </button>
                  <button
                    onClick={() => handleAnswer(question.id, false)}
                    className={`w-12 h-12 rounded-full font-bold text-lg transition-all duration-200 ${
                      answers[question.id] === false
                        ? 'bg-gray-700 text-white shadow-lg shadow-gray-700/30 scale-105'
                        : 'bg-gray-100 text-gray-400 hover:bg-gray-200 hover:text-gray-600'
                    }`}
                  >
                    X
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Progress Indicator */}
        <div className="mb-4">
          <div className="flex justify-between text-xs text-gray-500 mb-1">
            <span>응답 진행률</span>
            <span>{Object.values(answers).filter(a => a !== null).length} / {questions.length}</span>
          </div>
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 transition-all duration-300"
              style={{
                width: `${(Object.values(answers).filter(a => a !== null).length / questions.length) * 100}%`
              }}
            />
          </div>
        </div>

        {/* Submit Button */}
        <div className="pb-6">
          <button
            onClick={handleSubmit}
            disabled={!allAnswered}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:shadow-none text-white font-semibold py-3 px-6 rounded-xl shadow-lg shadow-blue-600/30 transition-all duration-200 active:scale-[0.98] disabled:active:scale-100"
          >
            {allAnswered ? '다음 단계로 이동' : '모든 질문에 답해주세요'}
          </button>
        </div>
      </div>
    </div>
  );
}

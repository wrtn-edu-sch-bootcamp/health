import { useNavigate } from 'react-router-dom';

const problemCards = [
  '병원 방문 권장이라고 했는데 왜인지 모르겠나요?',
  '처방약 이름이 어려워 이해가 안 되나요?',
  '지금 집에 있어도 되는지 헷갈리나요?',
];

const features = [
  {
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    title: '위험도 체크',
  },
  {
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
      </svg>
    ),
    title: '병원 권고 설명',
  },
  {
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
      </svg>
    ),
    title: '처방약 해석',
  },
];

export default function LandingPage() {
  const navigate = useNavigate();

  const handleStartClick = () => {
    navigate('/input');
  };

  return (
    <div className="h-screen bg-gradient-to-b from-blue-50 to-white flex flex-col">
      <div className="max-w-md mx-auto px-5 py-6 flex flex-col flex-1">
        {/* Header Section */}
        <header className="text-center mb-5">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full mb-3">
            {/* Medical Cross Icon */}
            <svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-2 10h-4v4h-2v-4H7v-2h4V7h2v4h4v2z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 leading-tight mb-2">
            온라인 진료 이후, 지금 무엇을 해야 하는지 알려주는 AI
          </h1>
          <p className="text-gray-600 text-sm">
            경증 환자를 위한 행동 결정 보조 시스템
          </p>
        </header>

        {/* Problem Cards Section */}
        <section className="mt-8 mb-8">
          <div className="space-y-2">
            {problemCards.map((problem, index) => (
              <div
                key={index}
                className="bg-white rounded-lg px-4 py-3 shadow-sm border border-gray-100"
              >
                <div className="flex items-center gap-2">
                  <div className="flex-shrink-0 w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-blue-600 text-xs font-medium">?</span>
                  </div>
                  <p className="text-gray-700 text-sm">{problem}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Features Section */}
        <section className="mt-4 mb-8 flex-1">
          <h2 className="text-center text-xs font-medium text-gray-500 uppercase tracking-wider mb-3">
            핵심 기능
          </h2>
          <div className="grid grid-cols-3 gap-2">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-white rounded-lg p-3 shadow-sm border border-gray-100 text-center"
              >
                <div className="inline-flex items-center justify-center w-9 h-9 bg-blue-50 rounded-full text-blue-600 mb-2">
                  {feature.icon}
                </div>
                <h3 className="text-xs font-semibold text-gray-900">
                  {feature.title}
                </h3>
              </div>
            ))}
          </div>
        </section>

        {/* CTA Button */}
        <section className="mt-auto pb-4">
          <button
            onClick={handleStartClick}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3.5 px-6 rounded-xl shadow-lg shadow-blue-600/30 transition-all duration-200 active:scale-[0.98]"
          >
            행동 가이드 시작하기
          </button>
          <p className="text-center text-xs text-gray-400 mt-2">
            본 서비스는 의료 조언을 대체하지 않습니다
          </p>
        </section>
      </div>
    </div>
  );
}

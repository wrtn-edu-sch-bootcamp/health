import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { imageToBase64 } from '../utils/image';

export default function InputPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [symptoms, setSymptoms] = useState('');
  const [doctorAdvice, setDoctorAdvice] = useState('');
  const [prescriptionImage, setPrescriptionImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      setPrescriptionImage(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleRemoveImage = () => {
    setPrescriptionImage(null);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async () => {
    let imageBase64: string | null = null;
    if (prescriptionImage) {
      imageBase64 = await imageToBase64(prescriptionImage);
    }

    console.log('=== 입력 데이터 ===');
    console.log('증상:', symptoms);
    console.log('의사 선생님 말씀:', doctorAdvice);
    console.log('처방전 이미지:', prescriptionImage ? '있음' : '없음');

    navigate('/check', { 
      state: { 
        inputData: {
          symptoms,
          doctorAdvice,
          hasImage: !!prescriptionImage,
          imageBase64
        }
      } 
    });
  };

  return (
    <div className="h-screen bg-gradient-to-b from-blue-50 to-white flex flex-col">
      <div className="max-w-md mx-auto px-5 py-4 flex flex-col flex-1 w-full">
        {/* Header */}
        <header className="mb-3">
          <button
            onClick={() => navigate('/')}
            className="flex items-center text-gray-600 hover:text-gray-900 transition-colors mb-2"
          >
            <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            <span className="text-sm">뒤로가기</span>
          </button>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-medium text-blue-600 bg-blue-100 px-2 py-0.5 rounded-full">
              Step 1
            </span>
          </div>
          <h1 className="text-lg font-bold text-gray-900">
            진료 정보 입력
          </h1>
        </header>

        {/* Input Cards */}
        <div className="space-y-3 flex-1">
          {/* 증상 입력 */}
          <div className="bg-white rounded-lg p-3 shadow-sm border border-gray-100">
            <label className="block text-sm font-semibold text-gray-900 mb-1">
              증상 입력
            </label>
            <textarea
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder="현재 느끼는 증상을 적어주세요"
              className="w-full h-16 px-3 py-2 text-sm border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-gray-400"
            />
          </div>

          {/* 의사 선생님 말씀 입력 */}
          <div className="bg-white rounded-lg p-3 shadow-sm border border-gray-100">
            <label className="block text-sm font-semibold text-gray-900 mb-1">
              의사 선생님 말씀
            </label>
            <textarea
              value={doctorAdvice}
              onChange={(e) => setDoctorAdvice(e.target.value)}
              placeholder="의사 선생님이 하신 말씀을 적어주세요"
              className="w-full h-16 px-3 py-2 text-sm border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-gray-400"
            />
          </div>

          {/* 처방전 사진 업로드 */}
          <div className="bg-white rounded-lg p-3 shadow-sm border border-gray-100">
            <label className="block text-sm font-semibold text-gray-900 mb-1">
              처방전 사진 업로드
            </label>
            <p className="text-xs text-gray-500 mb-2">
              처방받은 약의 이름이 잘 보이게 사진을 업로드해주세요
            </p>
            
            {previewUrl ? (
              <div className="relative">
                <img
                  src={previewUrl}
                  alt="처방전 미리보기"
                  className="w-full h-24 object-cover rounded-lg"
                />
                <button
                  onClick={handleRemoveImage}
                  className="absolute top-1 right-1 w-6 h-6 bg-black/50 hover:bg-black/70 rounded-full flex items-center justify-center transition-colors"
                >
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ) : (
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-20 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center hover:border-blue-400 hover:bg-blue-50/50 transition-colors"
              >
                <svg className="w-6 h-6 text-gray-400 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span className="text-xs text-gray-500">클릭하여 사진 업로드</span>
              </button>
            )}
            
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
          </div>
        </div>

        {/* Submit Button */}
        <div className="mt-auto pt-3 pb-4">
          <button
            onClick={handleSubmit}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-xl shadow-lg shadow-blue-600/30 transition-all duration-200 active:scale-[0.98]"
          >
            다음 단계로 이동
          </button>
          <p className="text-center text-xs text-gray-400 mt-2">
            입력하신 정보는 AI 분석에만 사용됩니다
          </p>
        </div>
      </div>
    </div>
  );
}

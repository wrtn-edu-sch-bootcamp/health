import type { MedicineAnalysis } from '../types';

interface MedicineCardProps {
  medicine: MedicineAnalysis;
  index: number;
}

export default function MedicineCard({ medicine, index }: MedicineCardProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="bg-blue-600 px-4 py-2.5 flex items-center gap-2">
        <span className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center text-xs font-bold text-white">
          {index + 1}
        </span>
        <h3 className="font-bold text-white text-sm">
          {medicine.medicineName}
        </h3>
      </div>

      <div className="p-4 space-y-2.5 text-sm">
        {medicine.dosage && (
          <Row label="1회 용량" labelColor="text-blue-600" value={medicine.dosage} />
        )}
        <Row label="1일 횟수" labelColor="text-blue-600" value={`${medicine.frequencyPerDay}회`} />
        {medicine.durationDays != null && (
          <Row label="처방 일수" labelColor="text-blue-600" value={`${medicine.durationDays}일`} />
        )}
        <Row label="목적" labelColor="text-blue-600" value={medicine.purpose} />
        <Row label="복용법" labelColor="text-blue-600" value={medicine.usage} />

        {medicine.cautions.length > 0 && (
          <div className="flex gap-3">
            <span className="text-orange-600 font-medium min-w-[60px]">주의</span>
            <div>
              {medicine.cautions.map((c, i) => (
                <Tag key={i} text={c} variant="warning" />
              ))}
            </div>
          </div>
        )}

        {medicine.sideEffects.length > 0 && (
          <div className="flex gap-3">
            <span className="text-gray-500 font-medium min-w-[60px]">부작용</span>
            <div>
              {medicine.sideEffects.map((s, i) => (
                <Tag key={i} text={s} variant="muted" />
              ))}
            </div>
          </div>
        )}
      </div>

      {medicine.conflictWarning && (
        <div className="mx-4 mb-4 bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-2">
          <svg className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <p className="text-sm text-red-700 font-medium">
            {medicine.conflictWarning}
          </p>
        </div>
      )}
    </div>
  );
}

function Row({ label, labelColor, value }: { label: string; labelColor: string; value: string }) {
  return (
    <div className="flex gap-3">
      <span className={`${labelColor} font-medium min-w-[60px]`}>{label}</span>
      <span className="text-gray-700">{value}</span>
    </div>
  );
}

function Tag({ text, variant }: { text: string; variant: 'warning' | 'muted' }) {
  const cls = variant === 'warning'
    ? 'bg-orange-50 text-orange-700'
    : 'bg-gray-100 text-gray-600';
  return (
    <span className={`inline-block ${cls} text-xs px-2 py-0.5 rounded-full mr-1.5 mb-1`}>
      {text}
    </span>
  );
}

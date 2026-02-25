'use client';

import { MessageSquare, Briefcase } from 'lucide-react';

interface ToneDisplayProps {
  data: {
    primary: string;
    secondary: string[];
    formality: 'formal' | 'informal';
    professionalism: 'professional' | 'friendly';
  };
}

export default function ToneDisplay({ data }: ToneDisplayProps) {
  if (!data) {
    return (
      <div className="flex h-64 items-center justify-center text-gray-400">
        데이터가 없습니다
      </div>
    );
  }

  const isFormal = data.formality === 'formal';
  const isProfessional = data.professionalism === 'professional';

  return (
    <div>
      <h3 className="mb-4 text-lg font-semibold text-gray-900">톤 분류</h3>

      {/* 주요 톤 */}
      <div className="mb-5">
        <p className="mb-2 text-xs font-medium text-gray-500">주요 톤</p>
        <span className="inline-block rounded-full bg-blue-100 px-4 py-2 text-base font-semibold text-blue-800">
          {data.primary}
        </span>
      </div>

      {/* 부차적 톤 */}
      {data.secondary && data.secondary.length > 0 && (
        <div className="mb-5">
          <p className="mb-2 text-xs font-medium text-gray-500">부차적 톤</p>
          <div className="flex flex-wrap gap-2">
            {data.secondary.map((tone, index) => (
              <span
                key={index}
                className="inline-block rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-700"
              >
                {tone}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* 격식/비격식 */}
      <div className="mt-4 space-y-3">
        <div className="flex items-center gap-3 rounded-lg bg-gray-50 px-4 py-3">
          <MessageSquare
            className={`h-5 w-5 ${isFormal ? 'text-blue-600' : 'text-green-600'}`}
            aria-hidden="true"
          />
          <div className="flex-1">
            <p className="text-xs text-gray-500">격식 수준</p>
            <p
              className={`text-sm font-semibold ${
                isFormal ? 'text-blue-700' : 'text-green-700'
              }`}
            >
              {isFormal ? '격식체' : '비격식체'}
            </p>
          </div>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
              isFormal
                ? 'bg-blue-100 text-blue-700'
                : 'bg-green-100 text-green-700'
            }`}
          >
            {isFormal ? 'Formal' : 'Informal'}
          </span>
        </div>

        {/* 전문성 */}
        <div className="flex items-center gap-3 rounded-lg bg-gray-50 px-4 py-3">
          <Briefcase
            className={`h-5 w-5 ${isProfessional ? 'text-blue-600' : 'text-green-600'}`}
            aria-hidden="true"
          />
          <div className="flex-1">
            <p className="text-xs text-gray-500">전문성</p>
            <p
              className={`text-sm font-semibold ${
                isProfessional ? 'text-blue-700' : 'text-green-700'
              }`}
            >
              {isProfessional ? '전문적' : '친근한'}
            </p>
          </div>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
              isProfessional
                ? 'bg-blue-100 text-blue-700'
                : 'bg-green-100 text-green-700'
            }`}
          >
            {isProfessional ? 'Professional' : 'Friendly'}
          </span>
        </div>
      </div>
    </div>
  );
}

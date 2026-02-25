'use client';

import { BookOpen } from 'lucide-react';

interface VocabGaugeProps {
  data: {
    score: number;
    technicalTermRatio: number;
    examples: string[];
  };
}

const LEVELS = [
  { label: '매우 쉬움', color: 'bg-green-400' },
  { label: '쉬움', color: 'bg-green-300' },
  { label: '보통', color: 'bg-yellow-400' },
  { label: '어려움', color: 'bg-orange-400' },
  { label: '매우 전문적', color: 'bg-red-400' },
];

export default function VocabGauge({ data }: VocabGaugeProps) {
  if (!data) {
    return (
      <div className="flex h-64 items-center justify-center text-gray-400">
        데이터가 없습니다
      </div>
    );
  }

  // score를 1~5 범위로 보정
  const score = Math.max(1, Math.min(5, Math.round(data.score)));
  const activeIndex = score - 1;
  const techPercent = Math.round(data.technicalTermRatio * 100);

  return (
    <div>
      <h3 className="mb-4 text-lg font-semibold text-gray-900">어휘 수준</h3>

      {/* 점수 표시 */}
      <div className="mb-5 flex items-center justify-center gap-3">
        <BookOpen className="h-6 w-6 text-blue-600" aria-hidden="true" />
        <span className="text-4xl font-bold text-gray-900">{score}</span>
        <span className="text-lg text-gray-500">/ 5</span>
      </div>

      {/* 5단계 게이지 바 */}
      <div className="mb-2">
        <div className="flex gap-1">
          {LEVELS.map((level, index) => (
            <div
              key={index}
              className={`h-3 flex-1 rounded-full transition-all ${
                index <= activeIndex
                  ? LEVELS[activeIndex].color
                  : 'bg-gray-200'
              }`}
              title={level.label}
            />
          ))}
        </div>
        <div className="mt-1 flex justify-between">
          <span className="text-xs text-gray-400">쉬움</span>
          <span className="text-xs font-medium text-gray-700">
            {LEVELS[activeIndex].label}
          </span>
          <span className="text-xs text-gray-400">전문적</span>
        </div>
      </div>

      {/* 전문 용어 비율 */}
      <div className="mt-5">
        <div className="mb-1 flex items-center justify-between">
          <span className="text-xs font-medium text-gray-600">
            전문 용어 비율
          </span>
          <span className="text-xs font-semibold text-gray-900">
            {techPercent}%
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
          <div
            className="h-full rounded-full bg-blue-500 transition-all"
            style={{ width: `${techPercent}%` }}
          />
        </div>
      </div>

      {/* 예시 어휘 */}
      {data.examples && data.examples.length > 0 && (
        <div className="mt-5">
          <p className="mb-2 text-xs font-medium text-gray-600">
            특징적 어휘
          </p>
          <div className="flex flex-wrap gap-2">
            {data.examples.slice(0, 5).map((word, index) => (
              <span
                key={index}
                className="inline-block rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700"
              >
                {word}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

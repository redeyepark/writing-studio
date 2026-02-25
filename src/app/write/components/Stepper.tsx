'use client';

import { Check } from 'lucide-react';
import { useWritingContext } from '../context';

const STEP_LABELS = [
  '목적 정의',
  '구조 설계',
  '초안 작성',
  '퇴고',
  '최종 출력',
] as const;

export default function Stepper() {
  const { step: currentStep, handleStepClick: onStepClick } = useWritingContext();
  return (
    <nav aria-label="글쓰기 진행 단계">
      {/* 데스크톱: 가로 레이아웃 */}
      <ol className="hidden items-center sm:flex">
        {STEP_LABELS.map((label, index) => {
          const stepNumber = index + 1;
          const isCompleted = stepNumber < currentStep;
          const isCurrent = stepNumber === currentStep;
          const isClickable = isCompleted && onStepClick !== undefined;
          const isLastStep = index === STEP_LABELS.length - 1;

          return (
            <li
              key={stepNumber}
              className={`flex items-center ${isLastStep ? '' : 'flex-1'}`}
            >
              <button
                type="button"
                onClick={() => isClickable && onStepClick(stepNumber)}
                disabled={!isClickable}
                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isClickable
                    ? 'cursor-pointer hover:bg-gray-100'
                    : 'cursor-default'
                }`}
                aria-current={isCurrent ? 'step' : undefined}
                aria-label={`${stepNumber}단계: ${label}${
                  isCompleted ? ' (완료)' : isCurrent ? ' (현재)' : ''
                }`}
              >
                {/* 스텝 아이콘 */}
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    isCompleted
                      ? 'bg-green-100 text-green-700'
                      : isCurrent
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'bg-gray-100 text-gray-400'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    stepNumber
                  )}
                </span>

                {/* 스텝 라벨 */}
                <span
                  className={
                    isCompleted
                      ? 'text-green-700'
                      : isCurrent
                        ? 'text-blue-700'
                        : 'text-gray-400'
                  }
                >
                  {label}
                </span>
              </button>

              {/* 연결선 */}
              {!isLastStep && (
                <div
                  className={`mx-1 h-px flex-1 ${
                    stepNumber < currentStep ? 'bg-green-300' : 'bg-gray-200'
                  }`}
                  aria-hidden="true"
                />
              )}
            </li>
          );
        })}
      </ol>

      {/* 모바일: 컴팩트 레이아웃 */}
      <div className="sm:hidden">
        {/* 상단 진행률 표시 */}
        <div className="mb-3 flex items-center justify-between">
          <span className="text-sm font-medium text-gray-700">
            {currentStep}단계: {STEP_LABELS[currentStep - 1]}
          </span>
          <span className="text-xs text-gray-400">
            {currentStep} / {STEP_LABELS.length}
          </span>
        </div>

        {/* 도트 인디케이터 */}
        <ol className="flex items-center justify-center gap-2">
          {STEP_LABELS.map((label, index) => {
            const stepNumber = index + 1;
            const isCompleted = stepNumber < currentStep;
            const isCurrent = stepNumber === currentStep;
            const isClickable = isCompleted && onStepClick !== undefined;

            return (
              <li key={stepNumber}>
                <button
                  type="button"
                  onClick={() => isClickable && onStepClick(stepNumber)}
                  disabled={!isClickable}
                  className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
                    isClickable
                      ? 'cursor-pointer hover:opacity-80'
                      : 'cursor-default'
                  } ${
                    isCompleted
                      ? 'bg-green-100 text-green-700'
                      : isCurrent
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'bg-gray-100 text-gray-400'
                  }`}
                  aria-label={`${stepNumber}단계: ${label}${
                    isCompleted ? ' (완료)' : isCurrent ? ' (현재)' : ''
                  }`}
                  aria-current={isCurrent ? 'step' : undefined}
                >
                  {isCompleted ? (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <span className="text-xs font-bold">{stepNumber}</span>
                  )}
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}

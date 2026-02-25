'use client';

import { PenLine } from 'lucide-react';
import { WritingProvider, useWritingContext } from './context';
import Stepper from './components/Stepper';
import Step1Purpose from './components/Step1Purpose';
import Step2Structure from './components/Step2Structure';
import Step3Draft from './components/Step3Draft';
import Step4Review from './components/Step4Review';
import Step5Final from './components/Step5Final';

function WritePageContent() {
  const { step, id } = useWritingContext();

  // 세션 ID가 아직 생성되지 않은 경우 로딩 표시
  if (!id) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-12">
        <div className="flex items-center gap-3">
          <PenLine className="h-6 w-6 text-gray-900" aria-hidden="true" />
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            글쓰기 워크플로우
          </h1>
        </div>
        <div className="mt-8 flex justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />
        </div>
      </main>
    );
  }

  function renderCurrentStep() {
    switch (step) {
      case 1:
        return <Step1Purpose />;
      case 2:
        return <Step2Structure />;
      case 3:
        return <Step3Draft />;
      case 4:
        return <Step4Review />;
      case 5:
        return <Step5Final />;
      default:
        return null;
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      {/* 헤더 */}
      <div className="flex items-center gap-3">
        <PenLine className="h-6 w-6 text-gray-900" aria-hidden="true" />
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
          글쓰기 워크플로우
        </h1>
      </div>

      {/* 스텝퍼 */}
      <div className="mt-8 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <Stepper />
      </div>

      {/* 현재 스텝 컨텐츠 */}
      <div className="mt-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        {renderCurrentStep()}
      </div>
    </main>
  );
}

export default function WritePage() {
  return (
    <WritingProvider>
      <WritePageContent />
    </WritingProvider>
  );
}

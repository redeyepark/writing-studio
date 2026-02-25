import { Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import ApplyStyleContent from './components/ApplyStyleContent';

// useSearchParams()를 사용하는 클라이언트 컴포넌트를 Suspense로 감싸야 합니다.
// Next.js 16에서 정적 빌드 시 Suspense 바운더리가 필수입니다.
export default function ApplyStylePage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-5xl px-6 py-12">
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-6 w-6 animate-spin text-gray-400" aria-hidden="true" />
            <span className="ml-2 text-sm text-gray-500">로딩 중...</span>
          </div>
        </main>
      }
    >
      <ApplyStyleContent />
    </Suspense>
  );
}

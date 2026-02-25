'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, RotateCcw, Home } from 'lucide-react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-[60vh] items-center justify-center px-6 py-12">
      <div className="mx-auto max-w-md text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
          <AlertTriangle className="h-8 w-8 text-red-600" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
          오류가 발생했습니다
        </h1>
        <p className="mt-3 text-sm text-gray-500">
          예기치 않은 문제가 발생했습니다. 아래 세부 정보를 확인해주세요.
        </p>

        <details className="mt-6 rounded-xl border border-gray-200 bg-gray-50 p-4 text-left">
          <summary className="cursor-pointer text-sm font-medium text-gray-700">
            오류 세부 정보
          </summary>
          <p className="mt-2 break-words text-sm text-gray-600">
            {error.message}
          </p>
          {error.digest && (
            <p className="mt-1 text-xs text-gray-400">
              Digest: {error.digest}
            </p>
          )}
        </details>

        <div className="mt-8 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            다시 시도
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition-colors hover:bg-gray-50"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            홈으로 돌아가기
          </Link>
        </div>
      </div>
    </main>
  );
}

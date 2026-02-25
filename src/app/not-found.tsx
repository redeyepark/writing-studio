import Link from 'next/link';
import { Home, FileQuestion } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="flex min-h-[60vh] items-center justify-center px-6 py-12">
      <div className="mx-auto max-w-md text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
          <FileQuestion className="h-8 w-8 text-gray-400" aria-hidden="true" />
        </div>
        <p className="text-5xl font-bold text-gray-300">404</p>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-gray-900">
          페이지를 찾을 수 없습니다
        </h1>
        <p className="mt-3 text-sm text-gray-500">
          요청하신 페이지가 존재하지 않거나 이동되었을 수 있습니다.
        </p>
        <div className="mt-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            홈으로 돌아가기
          </Link>
        </div>
      </div>
    </main>
  );
}

import { Loader2 } from 'lucide-react';

export default function StylesLoading() {
  return (
    <main className="flex min-h-[60vh] items-center justify-center px-6 py-12">
      <div className="text-center">
        <Loader2
          className="mx-auto h-8 w-8 animate-spin text-blue-600"
          aria-hidden="true"
        />
        <p className="mt-4 text-sm font-medium text-gray-600">
          스타일 목록 불러오는 중...
        </p>
      </div>
    </main>
  );
}

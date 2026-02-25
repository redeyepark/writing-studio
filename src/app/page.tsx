import Link from "next/link";
import { PenLine, BarChart3, ArrowRight } from "lucide-react";

export default function Home() {
  return (
    <main className="flex min-h-[calc(100vh-65px)] flex-col items-center justify-center bg-gradient-to-b from-white to-gray-50 px-6">
      <section className="mx-auto max-w-2xl text-center">
        <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
          글쓰기 스튜디오
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-gray-600">
          AI가 안내하는 체계적 글쓰기와 문체 분석
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            href="/write"
            className="inline-flex items-center gap-2 rounded-lg bg-gray-900 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-gray-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900"
          >
            <PenLine className="h-4 w-4" aria-hidden="true" />
            글쓰기 시작
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/analyze"
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-6 py-3 text-sm font-semibold text-gray-900 shadow-sm transition-colors hover:bg-gray-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600"
          >
            <BarChart3 className="h-4 w-4" aria-hidden="true" />
            문체 분석
          </Link>
        </div>
      </section>
    </main>
  );
}

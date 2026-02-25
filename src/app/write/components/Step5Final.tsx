'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Copy,
  Check,
  FileText,
  Code,
  RotateCcw,
  BarChart3,
} from 'lucide-react';

import { useWritingContext } from '../context';

export default function Step5Final() {
  const {
    title,
    draft,
    setTitle,
    setFinalOutput,
    resetSession,
    handlePrev,
  } = useWritingContext();
  const router = useRouter();
  const [copied, setCopied] = useState(false);

  // 마운트 시 초기화
  useEffect(() => {
    // 타이틀이 비어있으면 초안 첫 줄에서 자동 생성
    if (!title && draft) {
      const firstLine = draft.split('\n').find((line) => line.trim() !== '');
      if (firstLine) {
        const suggested = firstLine.trim().slice(0, 50);
        setTitle(suggested);
      }
    }

    // finalOutput 설정
    if (draft) {
      setFinalOutput(draft);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  

  function downloadAsMarkdown() {
    const content = `# ${title}\n\n${draft}`;
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${title || '초안'}.md`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  }

  function downloadAsHtml() {
    const htmlContent = `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 800px; margin: 0 auto; padding: 2rem; line-height: 1.8; color: #1a1a1a; }
    h1 { font-size: 2rem; margin-bottom: 1.5rem; border-bottom: 2px solid #e5e7eb; padding-bottom: 0.5rem; }
    pre { white-space: pre-wrap; font-family: inherit; }
  </style>
</head>
<body>
  <h1>${escapeHtml(title)}</h1>
  <pre>${escapeHtml(draft)}</pre>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${title || '초안'}.html`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  }

  function escapeHtml(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  async function copyToClipboard() {
    const content = `# ${title}\n\n${draft}`;
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // 클립보드 API 실패 시 fallback
      const textarea = document.createElement('textarea');
      textarea.value = content;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  function handleAnalyze() {
    sessionStorage.setItem('analyzeText', draft);
    router.push('/analyze');
  }

  function handleReset() {
    resetSession();
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-gray-900">최종 출력</h2>
        <p className="mt-1 text-sm text-gray-500">
          제목을 편집하고, 최종 결과물을 다운로드하거나 복사할 수 있습니다.
        </p>
      </div>

      {/* 제목 입력 */}
      <fieldset>
        <label
          htmlFor="title"
          className="block text-sm font-semibold text-gray-800"
        >
          제목
        </label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="글의 제목을 입력하세요"
          className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
        />
      </fieldset>

      {/* 최종 미리보기 */}
      <div className="rounded-lg border border-gray-200 bg-gray-50">
        <div className="border-b border-gray-200 px-5 py-3">
          <h3 className="text-sm font-semibold text-gray-700">최종 미리보기</h3>
        </div>
        <div className="max-h-[500px] overflow-y-auto p-5">
          {title && (
            <h1 className="mb-4 text-xl font-bold text-gray-900">
              {title}
            </h1>
          )}
          <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-gray-800">
            {draft || '내용이 없습니다.'}
          </pre>
        </div>
      </div>

      {/* 액션 버튼 그룹 */}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={downloadAsMarkdown}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50"
        >
          <FileText className="h-4 w-4" aria-hidden="true" />
          Markdown 다운로드
        </button>

        <button
          type="button"
          onClick={downloadAsHtml}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50"
        >
          <Code className="h-4 w-4" aria-hidden="true" />
          HTML 다운로드
        </button>

        <button
          type="button"
          onClick={copyToClipboard}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-green-500" aria-hidden="true" />
              <span className="text-green-600">복사됨!</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" aria-hidden="true" />
              클립보드 복사
            </>
          )}
        </button>
      </div>

      {/* 추가 액션 */}
      <div className="flex flex-wrap gap-3 border-t border-gray-200 pt-6">
        <button
          type="button"
          onClick={handleAnalyze}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <BarChart3 className="h-4 w-4" aria-hidden="true" />
          문체 분석하기
        </button>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          처음부터 다시
        </button>
      </div>

      {/* 이전 버튼 */}
      <div className="flex justify-start pt-4">
        <button
          type="button"
          onClick={handlePrev}
          className="rounded-lg border border-gray-300 bg-white px-6 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition-colors hover:bg-gray-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-400"
        >
          이전
        </button>
      </div>
    </div>
  );
}

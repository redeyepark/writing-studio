'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Copy, Download, Check, Loader2 } from 'lucide-react';

/** ResultPreview 컴포넌트 props */
interface ResultPreviewProps {
  /** 변환 결과 텍스트 */
  result: string;
  /** 원본 텍스트 (비교 표시용) */
  originalText: string;
  /** 스트리밍 진행 중 여부 */
  isStreaming: boolean;
  /** 스트리밍 완료 여부 */
  isComplete: boolean;
  /** 적용된 스타일 이름 */
  styleName?: string;
  /** 다운로드 시 사용할 파일 이름 (확장자 제외) */
  baseFileName: string;
}

/**
 * 변환 결과 미리보기 컴포넌트.
 *
 * 원문과 변환 결과를 나란히 표시하며,
 * 완료 시 복사 및 다운로드 기능을 제공합니다.
 * 스트리밍 중에는 커서 애니메이션을 표시합니다.
 */
export default function ResultPreview({
  result,
  originalText,
  isStreaming,
  isComplete,
  styleName,
  baseFileName,
}: ResultPreviewProps) {
  const [copied, setCopied] = useState(false);
  const resultScrollRef = useRef<HTMLDivElement>(null);

  // 결과 영역 자동 스크롤
  const scrollToBottom = useCallback(() => {
    if (resultScrollRef.current) {
      resultScrollRef.current.scrollTop = resultScrollRef.current.scrollHeight;
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [result, scrollToBottom]);

  // 클립보드 복사
  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(result);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // 클립보드 접근 실패 시 무시 (상위에서 에러 처리 가능)
    }
  }

  // 결과 다운로드
  function handleDownload() {
    const blob = new Blob([result], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${baseFileName}-styled.md`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  }

  // 결과가 없고 스트리밍도 아닌 경우 렌더링하지 않음
  if (!result && !isStreaming) return null;

  return (
    <section>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-700">3. 결과</h2>
        {/* 완료 시 액션 버튼 */}
        {isComplete && result && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400">
              {result.length.toLocaleString()}자
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-50"
              aria-label="결과 복사"
            >
              {copied ? (
                <>
                  <Check
                    className="h-3.5 w-3.5 text-green-500"
                    aria-hidden="true"
                  />
                  복사됨
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  복사
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-50"
              aria-label="결과 다운로드"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              다운로드
            </button>
          </div>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* 원문 */}
        <div>
          <p className="mb-2 text-xs font-medium text-gray-400">원문</p>
          <div className="max-h-[400px] overflow-y-auto rounded-xl border border-gray-200 bg-gray-50 p-5">
            <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-gray-600">
              {originalText}
            </pre>
          </div>
        </div>

        {/* 결과 */}
        <div>
          <p className="mb-2 text-xs font-medium text-gray-400">
            변환 결과
            {styleName && (
              <span className="ml-1 text-purple-500">
                ({styleName} 스타일)
              </span>
            )}
          </p>
          <div
            ref={resultScrollRef}
            className="max-h-[400px] overflow-y-auto rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
          >
            <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-gray-800">
              {result}
              {isStreaming && (
                <span className="inline-block h-4 w-0.5 animate-pulse bg-blue-500" />
              )}
            </pre>
          </div>
        </div>
      </div>

      {/* 스트리밍 상태 표시 */}
      {isStreaming && (
        <div className="mt-3 flex items-center gap-2 text-sm text-gray-500">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          <span>스타일 적용 중...</span>
        </div>
      )}
    </section>
  );
}

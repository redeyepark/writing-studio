'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { Wand2, StopCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { getSavedStyles, getStyleById } from '@/lib/styles';
import { useServerSentEvents } from '@/lib/streaming/useServerSentEvents';
import type { SavedStyle } from '@/types/style';
import StyleSelector from './StyleSelector';
import TextEditor from './TextEditor';
import ResultPreview from './ResultPreview';

/**
 * 스타일 적용 페이지의 오케스트레이터 컴포넌트.
 *
 * 3개의 서브 컴포넌트를 조합하고 스트리밍 로직을 관리합니다:
 * - StyleSelector: 스타일 선택 UI
 * - TextEditor: 텍스트 입력 / 파일 업로드
 * - ResultPreview: 변환 결과 미리보기 (복사/다운로드)
 */
export default function ApplyStyleContent() {
  const searchParams = useSearchParams();
  const [styles] = useState<SavedStyle[]>(() => getSavedStyles());
  const [selectedStyleId, setSelectedStyleId] = useState('');
  const [isLoaded, setIsLoaded] = useState(false);
  const [originalText, setOriginalText] = useState('');
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState<string | null>(null);

  // TASK-001에서 생성한 SSE 스트리밍 훅 활용
  const {
    data: resultText,
    status,
    isStreaming,
    error: streamError,
    start,
    abort,
  } = useServerSentEvents();

  const isComplete = status === 'complete';

  // 스트리밍 에러를 로컬 에러 상태에 동기화
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (streamError) setError(streamError);
  }, [streamError]);

  // 초기화: URL 파라미터 처리
  useEffect(() => {
    const idParam = searchParams.get('id');
    if (idParam) {
      const found = getStyleById(idParam);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (found) setSelectedStyleId(idParam);
    }

    setIsLoaded(true);
  }, [searchParams]);

  // 선택된 스타일 객체
  const selectedStyle = styles.find((s) => s.id === selectedStyleId);
  const canApply = !!selectedStyle && originalText.trim().length > 0 && !isStreaming;

  // 스타일 적용 (SSE 스트리밍)
  const handleApply = useCallback(async () => {
    if (!selectedStyle) return;
    setError(null);

    await start('/api/apply-style', {
      text: originalText,
      styleAnalysis: selectedStyle.analysis,
      styleName: selectedStyle.name,
    });
  }, [selectedStyle, originalText, start]);

  // 파일 업로드 핸들러
  const handleFileUpload = useCallback((content: string, name: string) => {
    setOriginalText(content);
    setFileName(name);
    setError(null);
  }, []);

  // 텍스트 직접 입력 핸들러
  const handleTextChange = useCallback((text: string) => {
    setOriginalText(text);
    setFileName('');
  }, []);

  // 에러 핸들러
  const handleError = useCallback((message: string) => {
    setError(message);
  }, []);

  // 다운로드용 기본 파일명 계산
  const baseFileName = fileName ? fileName.replace(/\.[^.]+$/, '') : 'result';

  if (!isLoaded) return null;

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      {/* 헤더 */}
      <div className="mb-8 flex items-center gap-3">
        <Wand2 className="h-6 w-6 text-gray-900" aria-hidden="true" />
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
          스타일 적용
        </h1>
      </div>

      <div className="space-y-8">
        <StyleSelector
          styles={styles}
          selectedStyleId={selectedStyleId}
          onSelect={setSelectedStyleId}
        />

        <TextEditor
          text={originalText}
          fileName={fileName}
          onTextChange={handleTextChange}
          onFileUpload={handleFileUpload}
          onError={handleError}
        />

        {/* 적용/중단 버튼 */}
        <div className="flex items-center gap-3">
          {!isStreaming ? (
            <button
              type="button"
              onClick={handleApply}
              disabled={!canApply}
              className={`inline-flex items-center gap-2 rounded-lg px-6 py-2.5 text-sm font-semibold shadow-sm transition-all ${
                canApply
                  ? 'bg-blue-600 text-white hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600'
                  : 'cursor-not-allowed bg-gray-200 text-gray-400'
              }`}
            >
              <Wand2 className="h-4 w-4" aria-hidden="true" />
              {resultText ? '다시 적용' : '스타일 적용'}
            </button>
          ) : (
            <button
              type="button"
              onClick={abort}
              className="inline-flex items-center gap-2 rounded-lg border border-red-300 bg-white px-5 py-2.5 text-sm font-semibold text-red-600 shadow-sm transition-colors hover:bg-red-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400"
            >
              <StopCircle className="h-4 w-4" aria-hidden="true" />
              중단
            </button>
          )}
        </div>

        {/* 에러 표시 */}
        {error && (
          <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4">
            <AlertCircle
              className="mt-0.5 h-5 w-5 shrink-0 text-red-500"
              aria-hidden="true"
            />
            <div className="flex-1">
              <p className="text-sm font-medium text-red-800">{error}</p>
              <button
                type="button"
                onClick={handleApply}
                className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-red-600 underline hover:text-red-700"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                다시 시도
              </button>
            </div>
          </div>
        )}

        <ResultPreview
          result={resultText}
          originalText={originalText}
          isStreaming={isStreaming}
          isComplete={isComplete}
          styleName={selectedStyle?.name}
          baseFileName={baseFileName}
        />
      </div>
    </main>
  );
}

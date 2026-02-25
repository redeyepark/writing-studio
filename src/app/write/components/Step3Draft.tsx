'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { Loader2, AlertCircle, StopCircle, RefreshCw } from 'lucide-react';

import { useWritingContext } from '../context';
import type { DraftRequest } from '@/types/api';

export default function Step3Draft() {
  const {
    purpose,
    audience,
    channel,
    contentType,
    outline,
    draft,
    setDraft,
    handleNext,
    handlePrev,
  } = useWritingContext();
  const [isStreaming, setIsStreaming] = useState(false);
  const [displayText, setDisplayText] = useState(draft);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const accumulatedTextRef = useRef(draft);
  const scrollRef = useRef<HTMLDivElement>(null);

  // 스크롤을 최하단으로 이동
  const scrollToBottom = useCallback(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [displayText, scrollToBottom]);

  async function handleGenerate() {
    setError(null);
    setIsStreaming(true);
    accumulatedTextRef.current = '';
    setDisplayText('');

    const controller = new AbortController();
    abortControllerRef.current = controller;

    const requestBody: DraftRequest = {
      purpose: purpose,
      audience: audience,
      channel: channel,
      contentType: contentType,
      outline: outline,
    };

    try {
      const response = await fetch('/api/draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`서버 오류가 발생했습니다. (${response.status})`);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('응답 스트림을 읽을 수 없습니다.');
      }

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        // SSE 형식 파싱: 줄 단위로 처리
        const lines = buffer.split('\n');
        // 마지막 줄은 불완전할 수 있으므로 버퍼에 남겨둠
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || !trimmed.startsWith('data: ')) continue;

          const payload = trimmed.slice(6); // "data: " 이후

          if (payload === '[DONE]') {
            // 스트리밍 완료
            setIsStreaming(false);
            setDraft(accumulatedTextRef.current);
            abortControllerRef.current = null;
            return;
          }

          try {
            const chunk = JSON.parse(payload) as string;
            accumulatedTextRef.current += chunk;
            setDisplayText(accumulatedTextRef.current);
          } catch {
            // JSON 파싱 실패 시 원본 텍스트 사용
            accumulatedTextRef.current += payload;
            setDisplayText(accumulatedTextRef.current);
          }
        }
      }

      // 스트림이 종료되었지만 [DONE]을 받지 못한 경우
      if (accumulatedTextRef.current) {
        setDraft(accumulatedTextRef.current);
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        // 사용자가 중단한 경우
        if (accumulatedTextRef.current) {
          setDraft(accumulatedTextRef.current);
        }
      } else {
        setError(
          err instanceof Error
            ? err.message
            : '알 수 없는 오류가 발생했습니다.'
        );
      }
    } finally {
      setIsStreaming(false);
      abortControllerRef.current = null;
    }
  }

  function handleStop() {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  }

  const hasDraft = draft.trim().length > 0;
  const hasDisplayText = displayText.trim().length > 0;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-gray-900">초안 작성</h2>
        <p className="mt-1 text-sm text-gray-500">
          AI가 아웃라인을 기반으로 초안을 생성합니다.
        </p>
      </div>

      {/* 생성 / 중단 버튼 */}
      <div className="flex items-center gap-3">
        {!isStreaming ? (
          <button
            type="button"
            onClick={handleGenerate}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            {hasDraft || hasDisplayText ? '초안 재생성' : '초안 생성'}
          </button>
        ) : (
          <button
            type="button"
            onClick={handleStop}
            className="inline-flex items-center gap-2 rounded-lg border border-red-300 bg-white px-5 py-2.5 text-sm font-semibold text-red-600 shadow-sm transition-colors hover:bg-red-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400"
          >
            <StopCircle className="h-4 w-4" aria-hidden="true" />
            중단
          </button>
        )}

        {isStreaming && (
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>생성 중...</span>
          </div>
        )}
      </div>

      {/* 오류 표시 */}
      {error && (
        <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" aria-hidden="true" />
          <div className="flex-1">
            <p className="text-sm font-medium text-red-800">{error}</p>
            <button
              type="button"
              onClick={handleGenerate}
              className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-red-600 underline hover:text-red-700"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              다시 시도
            </button>
          </div>
        </div>
      )}

      {/* 초안 텍스트 표시 */}
      {(hasDisplayText || isStreaming) && (
        <div
          ref={scrollRef}
          className="max-h-[500px] overflow-y-auto rounded-lg border border-gray-200 bg-gray-50 p-5"
        >
          <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-gray-800">
            {displayText}
            {isStreaming && (
              <span className="inline-block h-4 w-0.5 animate-pulse bg-blue-500" />
            )}
          </pre>
        </div>
      )}

      {/* 이전 / 다음 버튼 */}
      <div className="flex justify-between pt-4">
        <button
          type="button"
          onClick={handlePrev}
          disabled={isStreaming}
          className="rounded-lg border border-gray-300 bg-white px-6 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition-colors hover:bg-gray-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          이전
        </button>
        <button
          type="button"
          onClick={handleNext}
          disabled={!hasDraft || isStreaming}
          className={`rounded-lg px-6 py-2.5 text-sm font-semibold transition-all ${
            hasDraft && !isStreaming
              ? 'bg-blue-600 text-white shadow-sm hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600'
              : 'cursor-not-allowed bg-gray-200 text-gray-400'
          }`}
        >
          다음
        </button>
      </div>
    </div>
  );
}

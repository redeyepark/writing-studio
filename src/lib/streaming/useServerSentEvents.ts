'use client';

import { useState, useRef, useCallback } from 'react';

/** SSE 스트리밍 상태 */
export type SSEStatus = 'idle' | 'streaming' | 'complete' | 'error';

/** useServerSentEvents 훅의 반환 타입 */
export interface UseServerSentEventsReturn {
  /** 누적된 스트리밍 데이터 텍스트 */
  data: string;
  /** 현재 스트리밍 상태 */
  status: SSEStatus;
  /** 스트리밍 중 여부 (편의 속성) */
  isStreaming: boolean;
  /** 에러 메시지 (에러 발생 시) */
  error: string | null;
  /** SSE 스트리밍을 시작합니다 */
  start: (url: string, body: unknown) => Promise<void>;
  /** 진행 중인 스트리밍을 중단합니다 */
  abort: () => void;
}

/** SSE 스트리밍 콜백 */
export interface SSECallbacks {
  /** 스트리밍 완료 시 최종 텍스트와 함께 호출 */
  onComplete?: (finalText: string) => void;
  /** 스트리밍 중단 시 현재까지의 텍스트와 함께 호출 */
  onAbort?: (partialText: string) => void;
}

/**
 * SSE(Server-Sent Events) 엔드포인트를 소비하는 React 19 훅입니다.
 *
 * API 엔드포인트에 POST 요청을 보내고, text/event-stream 응답을
 * 실시간으로 파싱하여 텍스트 데이터를 누적합니다.
 *
 * @example
 * ```tsx
 * const { data, isStreaming, error, start, abort } = useServerSentEvents({
 *   onComplete: (text) => dispatch({ type: 'SET_DRAFT', payload: text }),
 * });
 *
 * // 스트리밍 시작
 * await start('/api/draft', requestBody);
 *
 * // 스트리밍 중단
 * abort();
 * ```
 */
export function useServerSentEvents(
  callbacks?: SSECallbacks
): UseServerSentEventsReturn {
  const [data, setData] = useState('');
  const [status, setStatus] = useState<SSEStatus>('idle');
  const [error, setError] = useState<string | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const accumulatedTextRef = useRef('');
  // ref로 콜백을 안정화하여 useCallback 의존성에서 제외
  const callbacksRef = useRef(callbacks);
  callbacksRef.current = callbacks;

  const abort = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  }, []);

  const start = useCallback(
    async (url: string, body: unknown): Promise<void> => {
      // 이전 스트리밍이 진행 중이면 중단
      abort();

      // 상태 초기화
      setError(null);
      setStatus('streaming');
      accumulatedTextRef.current = '';
      setData('');

      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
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
              setStatus('complete');
              abortControllerRef.current = null;
              callbacksRef.current?.onComplete?.(accumulatedTextRef.current);
              return;
            }

            try {
              const chunk = JSON.parse(payload) as string;
              accumulatedTextRef.current += chunk;
              setData(accumulatedTextRef.current);
            } catch {
              // JSON 파싱 실패 시 원본 텍스트 사용
              accumulatedTextRef.current += payload;
              setData(accumulatedTextRef.current);
            }
          }
        }

        // 스트림이 종료되었지만 [DONE]을 받지 못한 경우
        if (accumulatedTextRef.current) {
          setStatus('complete');
          callbacksRef.current?.onComplete?.(accumulatedTextRef.current);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          // 사용자가 중단한 경우 - complete로 전환
          setStatus('complete');
          callbacksRef.current?.onAbort?.(accumulatedTextRef.current);
        } else {
          setError(
            err instanceof Error
              ? err.message
              : '알 수 없는 오류가 발생했습니다.'
          );
          setStatus('error');
        }
      } finally {
        abortControllerRef.current = null;
      }
    },
    [abort]
  );

  return {
    data,
    status,
    isStreaming: status === 'streaming',
    error,
    start,
    abort,
  };
}

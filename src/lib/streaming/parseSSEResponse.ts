import { MessageStream } from '@anthropic-ai/sdk/lib/MessageStream';

// SSE 응답 헤더 상수
export const SSE_HEADERS = {
  'Content-Type': 'text/event-stream',
  'Cache-Control': 'no-cache',
  Connection: 'keep-alive',
} as const;

// SSE 완료 sentinel
const SSE_DONE_SIGNAL = 'data: [DONE]\n\n';

/**
 * 텍스트 청크를 SSE 데이터 형식으로 인코딩합니다.
 * 형식: `data: JSON_STRING\n\n`
 */
function encodeSSEChunk(encoder: TextEncoder, chunk: string): Uint8Array {
  return encoder.encode(`data: ${JSON.stringify(chunk)}\n\n`);
}

/**
 * SSE 에러 메시지를 인코딩합니다.
 */
function encodeSSEError(encoder: TextEncoder, errorMessage: string): Uint8Array {
  return encoder.encode(`data: ${JSON.stringify({ error: errorMessage })}\n\n`);
}

/**
 * Claude API의 MessageStream을 SSE ReadableStream으로 변환합니다.
 *
 * Claude SDK의 스트리밍 응답을 text/event-stream 형식의 ReadableStream으로 변환하여
 * 클라이언트에 실시간으로 텍스트를 전달합니다.
 */
export function createSSEStream(
  stream: MessageStream
): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();

  return new ReadableStream({
    async start(controller) {
      try {
        stream.on('text', (text) => {
          controller.enqueue(encodeSSEChunk(encoder, text));
        });

        stream.on('error', (error) => {
          const message =
            error instanceof Error
              ? error.message
              : '알 수 없는 오류가 발생했습니다.';
          controller.enqueue(encodeSSEError(encoder, message));
          controller.close();
        });

        // 스트림 완료 대기
        await stream.finalMessage();
        controller.enqueue(encoder.encode(SSE_DONE_SIGNAL));
        controller.close();
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : '스트리밍 중 오류가 발생했습니다.';
        controller.enqueue(encodeSSEError(encoder, message));
        controller.close();
      }
    },
  });
}

/**
 * Mock 텍스트를 SSE ReadableStream으로 변환합니다.
 *
 * MOCK_API 모드에서 실제 API 호출 없이 스트리밍을 시뮬레이션합니다.
 * 줄 단위로 분할하여 50ms 간격으로 전송합니다.
 */
export function createMockSSEStream(
  mockText: string,
  delayMs: number = 50
): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  // 줄바꿈 뒤에서 분할 (줄바꿈 문자 포함)
  const chunks = mockText.split(/(?<=\n)/);

  return new ReadableStream({
    async start(controller) {
      for (const chunk of chunks) {
        controller.enqueue(encodeSSEChunk(encoder, chunk));
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
      controller.enqueue(encoder.encode(SSE_DONE_SIGNAL));
      controller.close();
    },
  });
}

/**
 * SSE ReadableStream을 Response 객체로 래핑합니다.
 *
 * text/event-stream Content-Type과 캐시 비활성화 헤더가 포함된
 * 표준 SSE Response를 생성합니다.
 */
export function createSSEResponse(
  stream: ReadableStream<Uint8Array>
): Response {
  return new Response(stream, { headers: SSE_HEADERS });
}

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getClient } from '@/lib/claude';
import {
  createSSEStream,
  createMockSSEStream,
  createSSEResponse,
} from '@/lib/streaming/parseSSEResponse';
import { formatZodError } from '@/lib/validation/schemas';

/** Claude API 프롬프트 구성 */
export interface PromptConfig {
  systemPrompt: string;
  userPrompt: string;
}

/**
 * 유효성 검사 결과.
 * 성공 시 파싱된 데이터를, 실패 시 에러 메시지를 반환합니다.
 */
export type ValidationResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

/** 스트리밍 API 핸들러 설정 */
export interface StreamingHandlerConfig<TRequest> {
  /**
   * 요청 본문을 유효성 검사하고 타입이 지정된 데이터를 반환합니다.
   * 실패 시 에러 메시지를 반환합니다.
   */
  validate: (body: unknown) => ValidationResult<TRequest>;

  /**
   * 유효성 검사를 통과한 데이터로부터 Claude API 프롬프트를 구성합니다.
   */
  buildPrompts: (data: TRequest) => PromptConfig;

  /**
   * Mock 모드에서 사용할 응답 텍스트를 생성합니다.
   */
  createMockResponse: (data: TRequest) => string;

  /**
   * Claude API max_tokens 설정 (기본값: 4000)
   */
  maxTokens?: number;

  /**
   * Claude API 모델 설정 (기본값: 'claude-sonnet-4-5-20250514')
   */
  model?: string;
}

/**
 * Zod 스키마를 사용하여 ValidationResult를 반환하는 유효성 검사 함수를 생성합니다.
 *
 * createStreamingHandler의 validate 콜백으로 사용합니다.
 * 수동 if/else 유효성 검사를 Zod 스키마 기반으로 대체합니다.
 *
 * @example
 * ```ts
 * export const POST = createStreamingHandler<DraftRequest>({
 *   validate: createZodValidator(draftRequestSchema),
 *   buildPrompts: (data) => ({ ... }),
 *   createMockResponse: (data) => '...',
 * });
 * ```
 */
export function createZodValidator<T>(
  schema: z.ZodType<T>
): (body: unknown) => ValidationResult<T> {
  return (body: unknown): ValidationResult<T> => {
    const result = schema.safeParse(body);
    if (result.success) {
      return { success: true, data: result.data };
    }
    return { success: false, error: formatZodError(result.error) };
  };
}

/**
 * 스트리밍 API 라우트 핸들러를 생성하는 팩토리 함수입니다.
 *
 * 공통 패턴을 추상화합니다:
 * - 요청 본문 파싱 및 유효성 검사
 * - Mock API 모드 지원
 * - Claude API 스트리밍 호출
 * - SSE 응답 생성
 * - 에러 처리 (429 Rate Limit, 일반 에러)
 *
 * @example
 * ```ts
 * export const POST = createStreamingHandler<DraftRequest>({
 *   validate: createZodValidator(draftRequestSchema),
 *   buildPrompts: (data) => ({ systemPrompt: '...', userPrompt: '...' }),
 *   createMockResponse: (data) => '...',
 * });
 * ```
 */
export function createStreamingHandler<TRequest>(
  config: StreamingHandlerConfig<TRequest>
): (request: NextRequest) => Promise<Response> {
  const {
    validate,
    buildPrompts,
    createMockResponse,
    maxTokens = 4000,
    model = 'claude-sonnet-4-5-20250514',
  } = config;

  return async (request: NextRequest): Promise<Response> => {
    try {
      // 1. 요청 본문 파싱
      const body: unknown = await request.json();

      // 2. 유효성 검사
      const validationResult = validate(body);
      if (!validationResult.success) {
        return NextResponse.json(
          { error: validationResult.error },
          { status: 400 }
        );
      }

      const data = validationResult.data;

      // 3. Mock 모드 체크
      if (process.env.MOCK_API === 'true') {
        const mockText = createMockResponse(data);
        const mockStream = createMockSSEStream(mockText);
        return createSSEResponse(mockStream);
      }

      // 4. 프롬프트 구성
      const { systemPrompt, userPrompt } = buildPrompts(data);

      // 5. Claude API 스트리밍 호출
      const client = getClient();
      const stream = client.messages.stream({
        model,
        max_tokens: maxTokens,
        system: systemPrompt,
        messages: [{ role: 'user', content: userPrompt }],
      });

      // 6. SSE 응답 생성
      const sseStream = createSSEStream(stream);
      return createSSEResponse(sseStream);
    } catch (error) {
      // 429 Rate Limit 처리
      if (
        error !== null &&
        typeof error === 'object' &&
        'status' in error &&
        (error as { status: number }).status === 429
      ) {
        return NextResponse.json(
          { error: 'API 요청 한도를 초과했습니다. 잠시 후 다시 시도해주세요.' },
          { status: 429 }
        );
      }

      // 일반 에러 처리
      const errorMessage =
        error instanceof Error
          ? error.message
          : '서버 오류가 발생했습니다.';
      return NextResponse.json({ error: errorMessage }, { status: 500 });
    }
  };
}

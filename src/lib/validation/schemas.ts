import { z } from 'zod';

// ============================================================
// 공통 재사용 스키마
// ============================================================

/** 비어있지 않은 문자열 검증 (trim 후 최소 1자) */
export const nonEmptyString = z.string().min(1, '필수 항목입니다.');

/** 분석용 텍스트 검증 (최소 50자) */
export const analyzeText = z
  .string()
  .min(1, '분석할 텍스트는 필수 항목입니다.')
  .refine((val) => val.trim().length >= 50, {
    message: '텍스트는 최소 50자 이상이어야 합니다.',
  });

// ============================================================
// 콘텐츠 유형 enum
// ============================================================

export const contentTypeSchema = z.enum([
  'blog',
  'newsletter',
  'column',
  'report',
  'press-release',
  'sns-longform',
]);

// ============================================================
// 개요 항목 스키마
// ============================================================

export const outlineItemSchema = z.object({
  id: z.string(),
  text: z.string(),
  order: z.number(),
});

// ============================================================
// 리뷰 노트 스키마
// ============================================================

export const reviewNoteSchema = z.object({
  itemId: z.string(),
  checked: z.boolean(),
  memo: z.string(),
});

// ============================================================
// 문체 분석 결과 스키마
// ============================================================

export const styleAnalysisResultSchema = z.object({
  sentenceEndings: z.object({
    dominant: nonEmptyString,
    distribution: z.record(z.string(), z.number()),
    consistency: z.number(),
  }),
  sentenceLength: z.object({
    average: z.number(),
    min: z.number(),
    max: z.number(),
    distribution: z.array(z.number()),
  }),
  tone: z.object({
    primary: nonEmptyString,
    secondary: z.array(z.string()),
    formality: z.enum(['formal', 'informal']),
    professionalism: z.enum(['professional', 'friendly']),
  }),
  vocabularyLevel: z.object({
    score: z.number(),
    technicalTermRatio: z.number(),
    examples: z.array(z.string()),
  }),
});

// ============================================================
// API 요청 스키마
// ============================================================

/** 초안 생성 API 요청 스키마 */
export const draftRequestSchema = z.object({
  purpose: nonEmptyString.describe('목적(purpose)은 필수 항목입니다.'),
  audience: nonEmptyString.describe('대상 독자(audience)는 필수 항목입니다.'),
  channel: nonEmptyString.describe('채널(channel)은 필수 항목입니다.'),
  contentType: contentTypeSchema,
  outline: z
    .array(outlineItemSchema)
    .min(1, '개요(outline)는 최소 1개 이상의 항목이 필요합니다.'),
});

/** 문체 분석 API 요청 스키마 */
export const analyzeRequestSchema = z.object({
  text: analyzeText,
});

/** 리라이팅 API 요청 스키마 */
export const rewriteRequestSchema = z.object({
  originalDraft: nonEmptyString.describe(
    '원본 초안(originalDraft)은 필수 항목입니다.'
  ),
  reviewNotes: z.array(reviewNoteSchema),
  focus: z.enum(['structure', 'sentence', 'channel']),
});

/** 스타일 적용 API 요청 스키마 */
export const applyStyleRequestSchema = z.object({
  text: nonEmptyString.describe('변환할 텍스트(text)는 필수 항목입니다.'),
  styleAnalysis: styleAnalysisResultSchema,
  styleName: nonEmptyString.describe('문체 이름(styleName)은 필수 항목입니다.'),
});

// ============================================================
// Zod 에러를 사용자 친화적 메시지로 변환
// ============================================================

/**
 * Zod 유효성 검사 에러에서 첫 번째 이슈의 메시지를 추출합니다.
 * 경로 정보가 있는 경우 경로를 포함한 메시지를 반환합니다.
 */
export function formatZodError(error: z.ZodError): string {
  const firstIssue = error.issues[0];
  if (!firstIssue) return '유효성 검사에 실패했습니다.';

  const path = firstIssue.path.join('.');
  if (path) {
    return `${path}: ${firstIssue.message}`;
  }
  return firstIssue.message;
}

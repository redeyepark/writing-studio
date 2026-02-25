import { NextRequest, NextResponse } from 'next/server';
import { getClient } from '@/lib/claude';
import { withRetry } from '@/lib/retry';
import { AnalyzeResponse, StyleAnalysisResult } from '@/types/analysis';
import { analyzeRequestSchema, formatZodError, styleAnalysisResultSchema } from '@/lib/validation/schemas';

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();

    // Zod 스키마로 요청 유효성 검사
    const parsed = analyzeRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: formatZodError(parsed.error) },
        { status: 400 }
      );
    }

    const { text } = parsed.data;

    // Mock 모드 체크
    if (process.env.MOCK_API === 'true') {
      const mockResult = {
        sentenceEndings: {
          dominant: "~입니다",
          distribution: { "~입니다": 0.45, "~합니다": 0.30, "~이다": 0.15, "~해요": 0.10 },
          consistency: 0.75,
        },
        sentenceLength: {
          average: 18.5,
          min: 8,
          max: 32,
          distribution: [12, 18, 22, 15, 28, 14, 20, 25, 8, 32, 16, 19, 21, 17, 23],
        },
        tone: {
          primary: "설명적",
          secondary: ["분석적", "실용적"],
          formality: "formal" as const,
          professionalism: "professional" as const,
        },
        vocabularyLevel: {
          score: 3,
          technicalTermRatio: 0.12,
          examples: ["워크플로우", "콘텐츠", "최적화", "퇴고", "어절"],
        },
      };

      return NextResponse.json({ result: mockResult });
    }

    // 시스템 프롬프트: 한국어 문체 분석 전문가
    const systemPrompt = `당신은 한국어 문체 분석 전문가입니다. 주어진 텍스트의 문체를 분석하고 결과를 반드시 아래 JSON 스키마에 맞는 유효한 JSON으로만 응답하세요. JSON 외의 텍스트는 절대 포함하지 마세요.

## 분석 기준

### 종결어미 (sentenceEndings)
- 텍스트의 문장 종결 패턴을 분석합니다.
- dominant: 가장 많이 사용된 종결어미 패턴 (예: "~입니다", "~해요", "~한다", "~이다")
- distribution: 각 종결어미 패턴의 비율 (0~1 사이 소수, 합계 1.0)
- consistency: 종결어미 통일성 점수 (0~1, 1이 가장 통일적)

### 문장 길이 (sentenceLength)
- 어절(띄어쓰기로 구분된 단위) 기준으로 문장 길이를 측정합니다.
- average: 평균 어절 수 (소수점 첫째자리까지)
- min: 가장 짧은 문장의 어절 수
- max: 가장 긴 문장의 어절 수
- distribution: 각 문장의 어절 수 배열

### 톤 (tone)
- primary: 주요 톤 (예: "설명적", "논증적", "서사적", "대화적")
- secondary: 부차적 톤 배열
- formality: "formal" 또는 "informal"
- professionalism: "professional" 또는 "friendly"

### 어휘 수준 (vocabularyLevel)
- score: 1~5 사이 점수 (1: 매우 쉬움, 5: 매우 전문적)
- technicalTermRatio: 전문 용어 비율 (0~1)
- examples: 대표적인 전문 용어 또는 특징적 어휘 배열 (최대 5개)

## JSON 스키마
\`\`\`json
{
  "sentenceEndings": {
    "dominant": "string",
    "distribution": { "패턴": 0.0 },
    "consistency": 0.0
  },
  "sentenceLength": {
    "average": 0.0,
    "min": 0,
    "max": 0,
    "distribution": [0]
  },
  "tone": {
    "primary": "string",
    "secondary": ["string"],
    "formality": "formal" | "informal",
    "professionalism": "professional" | "friendly"
  },
  "vocabularyLevel": {
    "score": 0,
    "technicalTermRatio": 0.0,
    "examples": ["string"]
  }
}
\`\`\`

반드시 위 스키마에 정확히 맞는 JSON만 응답하세요. 마크다운 코드 블록 없이 순수 JSON만 출력하세요.`;

    const userPrompt = `다음 텍스트의 문체를 분석해주세요:\n\n${text}`;

    const client = getClient();

    // withRetry를 사용한 Claude API 호출 (non-streaming)
    const message = await withRetry(async () => {
      return client.messages.create({
        model: 'claude-sonnet-4-5-20250514',
        max_tokens: 2000,
        system: systemPrompt,
        messages: [{ role: 'user', content: userPrompt }],
      });
    }, 3);

    // 응답에서 텍스트 콘텐츠 추출
    const textContent = message.content.find((block) => block.type === 'text');
    if (!textContent || textContent.type !== 'text') {
      return NextResponse.json(
        { error: 'Claude API로부터 텍스트 응답을 받지 못했습니다.' },
        { status: 500 }
      );
    }

    // JSON 파싱
    let result: StyleAnalysisResult;
    try {
      const rawText = textContent.text.trim();
      // 마크다운 코드 블록이 포함된 경우 제거
      const jsonText = rawText.replace(/^```(?:json)?\s*\n?/, '').replace(/\n?```\s*$/, '');
      const parsed = JSON.parse(jsonText);

      // Zod 스키마로 응답 구조 유효성 검증
      const validated = styleAnalysisResultSchema.safeParse(parsed);
      if (!validated.success) {
        return NextResponse.json(
          {
            error:
              '분석 결과의 구조가 올바르지 않습니다. 다시 시도해주세요.',
          },
          { status: 500 }
        );
      }

      result = validated.data;
    } catch {
      return NextResponse.json(
        {
          error:
            '문체 분석 결과를 파싱하는 데 실패했습니다. 다시 시도해주세요.',
        },
        { status: 500 }
      );
    }

    const response: AnalyzeResponse = { result };
    return NextResponse.json(response);
  } catch (error) {
    // 429 Rate Limit 처리
    if (
      error !== null &&
      typeof error === 'object' &&
      'status' in error &&
      (error as { status: number }).status === 429
    ) {
      const headers = 'headers' in error
        ? (error as { headers?: Record<string, string> }).headers
        : undefined;
      const retryAfter = headers?.['retry-after'] ?? '60';

      return NextResponse.json(
        {
          error: 'API 요청 한도를 초과했습니다. 잠시 후 다시 시도해주세요.',
          retryAfter: parseInt(retryAfter, 10),
        },
        { status: 429 }
      );
    }

    const errorMessage =
      error instanceof Error ? error.message : '문체 분석 중 서버 오류가 발생했습니다.';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

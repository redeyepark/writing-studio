import { createStreamingHandler, createZodValidator } from '@/lib/api/createApiHandler';
import { applyStyleRequestSchema } from '@/lib/validation/schemas';
import { ApplyStyleRequest } from '@/types/api';
import { StyleAnalysisResult } from '@/types/analysis';

// 문체 분석 결과로부터 시스템 프롬프트 구성
function buildStyleSystemPrompt(styleAnalysis: StyleAnalysisResult, styleName: string): string {
  // 종결어미 분포를 문자열로 변환
  const endingDistribution = Object.entries(styleAnalysis.sentenceEndings.distribution)
    .map(([ending, ratio]) => `  - "${ending}": ${(ratio * 100).toFixed(1)}%`)
    .join('\n');

  return `당신은 한국어 문체 변환 전문가입니다. 주어진 텍스트를 "${styleName}" 문체로 변환하는 역할을 수행합니다.

## 대상 문체 특성

### 종결어미
- 지배적 종결어미: "${styleAnalysis.sentenceEndings.dominant}"
- 종결어미 분포:
${endingDistribution}
- 일관성 점수: ${(styleAnalysis.sentenceEndings.consistency * 100).toFixed(1)}%

### 문장 길이
- 평균 문장 길이: ${styleAnalysis.sentenceLength.average}어절
- 최소 문장 길이: ${styleAnalysis.sentenceLength.min}어절
- 최대 문장 길이: ${styleAnalysis.sentenceLength.max}어절

### 톤
- 주요 톤: ${styleAnalysis.tone.primary}
- 보조 톤: ${styleAnalysis.tone.secondary.join(', ') || '없음'}
- 격식: ${styleAnalysis.tone.formality === 'formal' ? '격식체' : '비격식체'}
- 전문성: ${styleAnalysis.tone.professionalism === 'professional' ? '전문적' : '친근한'}

### 어휘 수준
- 어휘 난이도 점수: ${styleAnalysis.vocabularyLevel.score}/10
- 전문 용어 비율: ${(styleAnalysis.vocabularyLevel.technicalTermRatio * 100).toFixed(1)}%

## 변환 지침

1. **내용 보존**: 원문의 의미와 정보를 정확히 유지하세요. 내용을 추가하거나 삭제하지 마세요.
2. **종결어미 적용**: 지배적 종결어미("${styleAnalysis.sentenceEndings.dominant}")를 중심으로 사용하되, 분포 비율을 참고하여 자연스럽게 변주하세요.
3. **문장 길이 조정**: 평균 ${styleAnalysis.sentenceLength.average}어절에 맞추어 문장 길이를 조정하세요.
4. **톤 반영**: ${styleAnalysis.tone.primary} 톤을 유지하고, ${styleAnalysis.tone.formality === 'formal' ? '격식체' : '비격식체'}로 작성하세요.
5. **어휘 수준 맞춤**: 어휘 난이도를 ${styleAnalysis.vocabularyLevel.score}/10 수준으로 맞추세요.
6. **자연스러움**: 기계적 변환이 아닌, 해당 문체로 자연스럽게 다시 쓰듯이 변환하세요.

변환된 전체 텍스트만 출력하세요. 설명이나 부가적인 코멘트는 포함하지 마세요.`;
}

export const POST = createStreamingHandler<ApplyStyleRequest>({
  validate: createZodValidator(applyStyleRequestSchema),

  buildPrompts(data) {
    const { text, styleAnalysis, styleName } = data;

    const systemPrompt = buildStyleSystemPrompt(styleAnalysis, styleName);

    const userPrompt = `다음 텍스트를 "${styleName}" 문체로 변환해주세요.

## 원본 텍스트
${text}

위 텍스트의 내용과 의미를 보존하면서, 지정된 문체 특성에 맞게 변환해주세요. 변환된 전체 텍스트만 출력해주세요.`;

    return { systemPrompt, userPrompt };
  },

  createMockResponse(data) {
    return `[문체 변환 완료 - "${data.styleName}" 스타일 적용]\n\n${data.text}\n\n---\n위 텍스트가 "${data.styleName}" 문체로 변환되었습니다.`;
  },
});

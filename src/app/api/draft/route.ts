import { createStreamingHandler, createZodValidator } from '@/lib/api/createApiHandler';
import { draftRequestSchema } from '@/lib/validation/schemas';
import { DraftRequest } from '@/types/api';
import { CONTENT_TYPES } from '@/lib/constants';

export const POST = createStreamingHandler<DraftRequest>({
  validate: createZodValidator(draftRequestSchema),

  buildPrompts(data) {
    const { purpose, audience, channel, contentType, outline } = data;

    // 콘텐츠 유형 레이블 조회
    const contentTypeOption = CONTENT_TYPES.find((ct) => ct.value === contentType);
    const contentTypeLabel = contentTypeOption?.label ?? contentType;
    const contentTypeDescription = contentTypeOption?.description ?? '';

    const systemPrompt = `당신은 숙련된 한국어 글쓰기 전문가입니다. 다음 원칙을 반드시 준수하세요:

1. **콘텐츠 유형**: "${contentTypeLabel}" (${contentTypeDescription}) 스타일에 맞게 작성하세요.
2. **대상 독자**: "${audience}" 수준에 맞는 어휘와 설명 깊이를 사용하세요.
3. **채널 최적화**: "${channel}" 채널에 적합한 분량, 톤, 형식으로 작성하세요.
4. **개요 구조**: 제공된 개요 항목을 자연스러운 흐름으로 연결하되, 각 항목의 핵심을 충실히 다루세요.
5. **한국어 글쓰기 원칙**:
   - 문장당 18~25어절을 유지하세요.
   - 능동태를 우선 사용하세요.
   - 핵심 포인트는 **볼드**로 강조하세요.
   - 단정적인 서술을 사용하세요 ("~것 같습니다" 대신 "~입니다").
   - 불필요한 수식어를 제거하고 간결하게 작성하세요.`;

    const outlineText = outline
      .sort((a, b) => a.order - b.order)
      .map((item, idx) => `${idx + 1}. ${item.text}`)
      .join('\n');

    const userPrompt = `다음 정보를 바탕으로 글을 작성해주세요.

## 글쓰기 목적
${purpose}

## 대상 독자
${audience}

## 발행 채널
${channel}

## 콘텐츠 유형
${contentTypeLabel}

## 개요
${outlineText}

위 개요를 기반으로 완성도 높은 글을 작성해주세요. 각 개요 항목을 자연스럽게 연결하고, 소제목을 활용하여 가독성을 높여주세요.`;

    return { systemPrompt, userPrompt };
  },

  createMockResponse(data) {
    return `## ${data.outline?.[0]?.text || '서론'}

글쓰기의 목적을 명확히 하는 것은 좋은 글의 출발점입니다. **${data.purpose || '목적'}**을 달성하기 위해서는 체계적인 접근이 필요합니다.

## ${data.outline?.[1]?.text || '본론'}

${data.audience || '독자'}를 위한 콘텐츠를 작성할 때는 다음 사항을 고려해야 합니다. 첫째, 대상의 지식 수준에 맞는 어휘를 선택합니다. 둘째, 핵심 메시지를 명확하게 전달합니다.

**채널 최적화**는 ${data.channel || '블로그'} 특성에 맞춰 톤과 분량을 조절하는 과정입니다. 각 채널마다 독자의 기대치가 다르기 때문에 이를 반영해야 합니다.

## ${data.outline?.[2]?.text || '적용 방법'}

실제 글쓰기에서 가장 중요한 것은 **독자의 관점에서 생각하는 것**입니다. 독자가 이 글을 읽고 어떤 행동을 할 수 있는지를 항상 고려하세요.

1. 핵심 메시지를 먼저 정합니다
2. 구조를 설계한 후 초안을 작성합니다
3. 퇴고 과정에서 불필요한 내용을 제거합니다

## ${data.outline?.[3]?.text || '마무리'}

좋은 글은 한 번에 완성되지 않습니다. 체계적인 워크플로우를 통해 단계별로 개선해 나가는 것이 핵심입니다. 지금 바로 시작해보세요.`;
  },
});

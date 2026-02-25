import { createStreamingHandler, createZodValidator } from '@/lib/api/createApiHandler';
import { rewriteRequestSchema } from '@/lib/validation/schemas';
import { RewriteRequest } from '@/types/api';

// 리라이팅 초점별 시스템 프롬프트 구성
function buildSystemPrompt(focus: RewriteRequest['focus']): string {
  const baseRole = `당신은 숙련된 한국어 글쓰기 편집 전문가입니다. 원고를 검토하고 개선하는 역할을 수행합니다.`;

  switch (focus) {
    case 'structure':
      return `${baseRole}

## 구조 중심 리라이팅 지침

1. **단락 재구성**: 논리적 흐름에 따라 단락을 재배치하세요.
2. **도입-본문-결론 균형**: 서론은 전체의 15~20%, 본문은 60~70%, 결론은 15~20% 비율을 유지하세요.
3. **전환 개선**: 단락 간 연결이 자연스럽게 이어지도록 전환 문장을 추가하거나 수정하세요.
4. **소제목 최적화**: 행동/판단 중심의 명확한 소제목으로 가독성을 높이세요.
5. **중복 제거**: 반복되는 내용을 통합하고 불필요한 섹션을 정리하세요.
6. **논리적 일관성**: 주장-근거-결론의 논리적 흐름을 강화하세요.`;

    case 'sentence':
      return `${baseRole}

## 문장 중심 리라이팅 지침

1. **문장 길이 조정**: 모든 문장을 18~25어절로 조정하세요. 너무 긴 문장은 분리하고, 너무 짧은 문장은 합치세요.
2. **종결어미 통일**: 글 전체의 종결어미를 통일하세요 (~입니다/~합니다 체 또는 ~이다/~한다 체).
3. **단정적 서술**: "~것 같습니다", "~수도 있습니다" 같은 유보적 표현을 단정적 서술로 변경하세요.
4. **능동태 우선**: 피동 표현("~되다", "~어지다")을 능동태로 전환하세요.
5. **핵심 강조**: 핵심 포인트를 **볼드**로 강조하세요.
6. **불필요한 수식어 제거**: "매우", "정말", "상당히" 같은 불필요한 수식어를 제거하세요.`;

    case 'channel':
      return `${baseRole}

## 채널 최적화 리라이팅 지침

1. **톤 최적화**: 대상 채널에 적합한 톤으로 조정하세요.
   - 블로그: SEO 친화적, 스캔 가능한 구조, 중간 톤
   - 뉴스레터: 개인적이고 친근한 톤, CTA 포함
   - 칼럼: 논증적이고 권위 있는 톤
   - 리포트: 객관적이고 데이터 기반 서술
   - 보도자료: 역피라미드 구조, 중립적 톤
   - SNS 장문: 경험 중심, 공감 유도
2. **분량 최적화**: 채널에 맞는 적정 분량으로 조정하세요.
3. **포맷 최적화**: 채널별 관행에 맞는 형식(리스트, 소제목, 인용 등)을 적용하세요.
4. **CTA 적합성**: 채널의 목적에 맞는 행동 유도(CTA)를 배치하세요.`;
  }
}

export const POST = createStreamingHandler<RewriteRequest>({
  validate: createZodValidator(rewriteRequestSchema),

  buildPrompts(data) {
    const { originalDraft, reviewNotes, focus } = data;

    const systemPrompt = buildSystemPrompt(focus);

    // 리뷰 노트를 사용자 프롬프트에 반영
    let reviewFeedback = '';
    if (reviewNotes && reviewNotes.length > 0) {
      const checkedNotes = reviewNotes.filter((note) => note.checked);
      if (checkedNotes.length > 0) {
        reviewFeedback = `\n\n## 검토 피드백 (확인된 항목)\n${checkedNotes
          .map((note, idx) => `${idx + 1}. ${note.memo}`)
          .join('\n')}`;
      }

      const uncheckedNotes = reviewNotes.filter((note) => !note.checked && note.memo.trim().length > 0);
      if (uncheckedNotes.length > 0) {
        reviewFeedback += `\n\n## 추가 메모\n${uncheckedNotes
          .map((note, idx) => `${idx + 1}. ${note.memo}`)
          .join('\n')}`;
      }
    }

    const userPrompt = `다음 원고를 리라이팅해주세요.

## 원본 초안
${originalDraft}
${reviewFeedback}

위 원고를 지침에 따라 개선해주세요. 개선된 전체 글을 출력해주세요.`;

    return { systemPrompt, userPrompt };
  },

  createMockResponse(data) {
    const focusLabel =
      data.focus === 'structure'
        ? '구조적으로'
        : data.focus === 'sentence'
          ? '문장 수준에서'
          : '채널에 맞게';

    return `[리라이팅 완료 - ${data.focus} 관점]\n\n${data.originalDraft}\n\n---\n위 원고가 ${focusLabel} 개선되었습니다.`;
  },
});

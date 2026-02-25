import { ContentType, OutlineItem, ReviewNote } from '@/types/writing';

export interface ContentTypeOption {
  value: ContentType;
  label: string;
  description: string;
}

export const CONTENT_TYPES: ContentTypeOption[] = [
  {
    value: 'blog',
    label: '블로그/아티클',
    description: 'SEO를 고려한 스캔 가능한 구조',
  },
  {
    value: 'newsletter',
    label: '뉴스레터',
    description: '개인적 톤, 주기적, CTA 포함',
  },
  {
    value: 'column',
    label: '칼럼/오피니언',
    description: '관점 중심, 논증적',
  },
  {
    value: 'report',
    label: '리포트/제안서',
    description: '구조적, 데이터 기반',
  },
  {
    value: 'press-release',
    label: '보도자료',
    description: '역피라미드, 객관적 톤',
  },
  {
    value: 'sns-longform',
    label: 'SNS 장문',
    description: '경험 중심, 브런치/링크드인',
  },
];

function createOutlineItems(texts: string[]): OutlineItem[] {
  return texts.map((text, index) => ({
    id: `outline-${index + 1}`,
    text,
    order: index + 1,
  }));
}

export const OUTLINE_TEMPLATES: Record<ContentType, OutlineItem[]> = {
  blog: createOutlineItems([
    '독자의 문제/질문',
    '핵심 개념과 판단 기준',
    '적용 방법 + 예시',
    '흔한 실수 또는 심화 주제',
    '요약 + CTA',
  ]),
  newsletter: createOutlineItems([
    '핵심 메시지 인사',
    '주요 토픽 1-2개',
    '추천 리소스/링크',
    'CTA + 다음 호 예고',
  ]),
  column: createOutlineItems([
    '주장의 요점',
    '근거 + 해석',
    '반론 또는 보강',
    '저자의 판단 + 제언',
  ]),
  report: createOutlineItems([
    '요약',
    '배경',
    '분석',
    '권고사항',
    '기대 효과',
  ]),
  'press-release': createOutlineItems([
    '핵심 사실(누가/무엇/언제/어디서)',
    '상세 내용',
    '인용문',
    '회사 소개',
  ]),
  'sns-longform': createOutlineItems([
    '경험/계기',
    '핵심 인사이트',
    '실천 방법',
    '마무리 메시지',
  ]),
};

function createReviewNotes(items: string[]): ReviewNote[] {
  return items.map((text, index) => ({
    itemId: `review-${index + 1}`,
    checked: false,
    memo: text,
  }));
}

export const REVIEW_CHECKLISTS = {
  structure: createReviewNotes([
    '서론이 독자의 문제나 질문으로 시작하는가?',
    '전체 흐름이 개념→기준→적용 순서인가?',
    '소제목이 행동/판단 중심 문장인가?',
    '불필요한 섹션이나 중복 내용이 없는가?',
    '결론에 핵심 요약과 CTA가 있는가?',
  ]),
  sentence: createReviewNotes([
    '문장이 18~25어절 이내인가?',
    '문장 종결 어미가 통일되어 있는가?',
    '단정적 서술을 사용하는가?',
    '감정 표현이나 감탄문이 없는가?',
    '핵심 포인트가 볼드 강조되어 있는가?',
    '단락 간 전환이 자연스러운가?',
  ]),
  channel: createReviewNotes([
    '분량이 채널 기준에 맞는가?',
    '톤이 채널에 적합한가?',
    '제목과 소제목이 매력적이고 명확한가?',
    'CTA가 목적에 부합하는가?',
  ]),
};

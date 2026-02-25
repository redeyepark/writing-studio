'use client';

import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from 'react';
import type {
  WritingSession,
  ContentType,
  OutlineItem,
  ReviewChecklist,
  ReviewNote,
} from '@/types/writing';

// --- 세션 ID 생성 ---

function generateSessionId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `session-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

// --- 빈 리뷰 체크리스트 ---

const emptyReviewChecklist: ReviewChecklist = {
  structure: [],
  sentence: [],
  channel: [],
};

// --- Context 타입 정의 ---

interface WritingContextValue {
  // 상태 값
  id: string;
  step: WritingSession['step'];
  purpose: string;
  audience: string;
  channel: string;
  contentType: ContentType;
  outline: OutlineItem[];
  draft: string;
  reviewChecklist: ReviewChecklist;
  finalOutput: string;
  title: string;

  // 상태 세터
  setPurpose: (value: string) => void;
  setAudience: (value: string) => void;
  setChannel: (value: string) => void;
  setContentType: (value: ContentType) => void;
  setOutline: (value: OutlineItem[]) => void;
  setDraft: (value: string) => void;
  setReviewChecklist: (value: ReviewChecklist) => void;
  setFinalOutput: (value: string) => void;
  setTitle: (value: string) => void;

  // 네비게이션
  goToStep: (targetStep: WritingSession['step']) => void;
  handleNext: () => void;
  handlePrev: () => void;
  handleStepClick: (step: number) => void;

  // 유효성 검증
  canProceedToStep: (targetStep: WritingSession['step']) => boolean;

  // 세션 초기화
  resetSession: () => void;
}

const WritingContext = createContext<WritingContextValue | null>(null);

// --- Provider ---

interface WritingProviderProps {
  children: ReactNode;
}

export function WritingProvider({ children }: WritingProviderProps) {
  // 개별 useState로 상태 관리
  const [id] = useState<string>(() => generateSessionId());
  const [step, setStep] = useState<WritingSession['step']>(1);
  const [purpose, setPurpose] = useState('');
  const [audience, setAudience] = useState('');
  const [channel, setChannel] = useState('');
  const [contentType, setContentType] = useState<ContentType>('blog');
  const [outline, setOutline] = useState<OutlineItem[]>([]);
  const [draft, setDraft] = useState('');
  const [reviewChecklist, setReviewChecklist] =
    useState<ReviewChecklist>(emptyReviewChecklist);
  const [finalOutput, setFinalOutput] = useState('');
  const [title, setTitle] = useState('');

  // 유효성 검증 함수
  const canProceedToStep = useCallback(
    (targetStep: WritingSession['step']): boolean => {
      // 현재 스텝 이하로는 항상 이동 가능
      if (targetStep <= step) {
        return true;
      }

      // 스텝 2로 이동하려면: 목적, 대상 독자, 채널, 콘텐츠 유형 필수
      if (targetStep >= 2) {
        if (
          !purpose.trim() ||
          !audience.trim() ||
          !channel.trim() ||
          !contentType
        ) {
          return false;
        }
      }

      // 스텝 3으로 이동하려면: 아웃라인 항목 최소 1개
      if (targetStep >= 3) {
        if (outline.length === 0) {
          return false;
        }
        const hasValidItem = outline.some((item) => item.text.trim() !== '');
        if (!hasValidItem) {
          return false;
        }
      }

      // 스텝 4로 이동하려면: 초안 작성 완료
      if (targetStep >= 4) {
        if (!draft.trim()) {
          return false;
        }
      }

      // 스텝 5로 이동하려면: 퇴고 체크리스트 검토
      if (targetStep >= 5) {
        const allChecked = (notes: ReviewNote[]): boolean =>
          notes.length > 0 && notes.every((note) => note.checked);

        if (
          !allChecked(reviewChecklist.structure) ||
          !allChecked(reviewChecklist.sentence) ||
          !allChecked(reviewChecklist.channel)
        ) {
          return false;
        }
      }

      return true;
    },
    [step, purpose, audience, channel, contentType, outline, draft, reviewChecklist]
  );

  // 네비게이션 함수
  const goToStep = useCallback(
    (targetStep: WritingSession['step']) => {
      if (canProceedToStep(targetStep)) {
        setStep(targetStep);
      }
    },
    [canProceedToStep]
  );

  const handleNext = useCallback(() => {
    if (step < 5) {
      const nextStep = (step + 1) as WritingSession['step'];
      goToStep(nextStep);
    }
  }, [step, goToStep]);

  const handlePrev = useCallback(() => {
    if (step > 1) {
      const prevStep = (step - 1) as WritingSession['step'];
      goToStep(prevStep);
    }
  }, [step, goToStep]);

  const handleStepClick = useCallback(
    (clickedStep: number) => {
      if (clickedStep < step) {
        goToStep(clickedStep as WritingSession['step']);
      }
    },
    [step, goToStep]
  );

  // 세션 초기화
  const resetSession = useCallback(() => {
    setStep(1);
    setPurpose('');
    setAudience('');
    setChannel('');
    setContentType('blog');
    setOutline([]);
    setDraft('');
    setReviewChecklist(emptyReviewChecklist);
    setFinalOutput('');
    setTitle('');
  }, []);

  const value: WritingContextValue = {
    // 상태 값
    id,
    step,
    purpose,
    audience,
    channel,
    contentType,
    outline,
    draft,
    reviewChecklist,
    finalOutput,
    title,

    // 상태 세터
    setPurpose,
    setAudience,
    setChannel,
    setContentType,
    setOutline,
    setDraft,
    setReviewChecklist,
    setFinalOutput,
    setTitle,

    // 네비게이션
    goToStep,
    handleNext,
    handlePrev,
    handleStepClick,

    // 유효성 검증
    canProceedToStep,

    // 세션 초기화
    resetSession,
  };

  return (
    <WritingContext.Provider value={value}>{children}</WritingContext.Provider>
  );
}

// --- Hook ---

export function useWritingContext(): WritingContextValue {
  const context = useContext(WritingContext);
  if (!context) {
    throw new Error(
      'useWritingContext는 WritingProvider 내부에서만 사용할 수 있습니다.'
    );
  }
  return context;
}

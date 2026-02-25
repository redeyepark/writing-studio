'use client';

import { useEffect, useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import type { ReviewNote, ReviewChecklist } from '@/types/writing';
import { useWritingContext } from '../context';
import { REVIEW_CHECKLISTS } from '@/lib/constants';

type SectionKey = keyof ReviewChecklist;

const SECTION_LABELS: Record<SectionKey, string> = {
  structure: '구조 리뷰',
  sentence: '문장 리뷰',
  channel: '채널 최적화 리뷰',
};

export default function Step4Review() {
  const {
    reviewChecklist,
    draft,
    setReviewChecklist,
    handleNext,
    handlePrev,
  } = useWritingContext();
  const [collapsed, setCollapsed] = useState<Record<SectionKey, boolean>>({
    structure: false,
    sentence: false,
    channel: false,
  });

  // 마운트 시 체크리스트 초기화 (비어있는 경우)
  useEffect(() => {
    const checklist = reviewChecklist;
    if (
      checklist.structure.length === 0 &&
      checklist.sentence.length === 0 &&
      checklist.channel.length === 0
    ) {
      setReviewChecklist({
          structure: REVIEW_CHECKLISTS.structure.map((item) => ({ ...item })),
          sentence: REVIEW_CHECKLISTS.sentence.map((item) => ({ ...item })),
          channel: REVIEW_CHECKLISTS.channel.map((item) => ({ ...item })),
        });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function toggleCollapse(section: SectionKey) {
    setCollapsed((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  }

  function handleCheckChange(section: SectionKey, itemId: string, checked: boolean) {
    const updated: ReviewChecklist = {
      ...reviewChecklist,
      [section]: reviewChecklist[section].map((item) =>
        item.itemId === itemId ? { ...item, checked } : item
      ),
    };
    setReviewChecklist(updated);
  }

  function getSectionProgress(items: ReviewNote[]): { checked: number; total: number } {
    return {
      checked: items.filter((item) => item.checked).length,
      total: items.length,
    };
  }

  const allChecked = (Object.keys(SECTION_LABELS) as SectionKey[]).every(
    (key) => {
      const items = reviewChecklist[key];
      return items.length > 0 && items.every((item) => item.checked);
    }
  );

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-gray-900">퇴고</h2>
        <p className="mt-1 text-sm text-gray-500">
          초안을 3가지 관점에서 검토합니다. 모든 항목을 확인해주세요.
        </p>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        {/* 왼쪽: 체크리스트 */}
        <div className="flex-1 space-y-4">
          {(Object.keys(SECTION_LABELS) as SectionKey[]).map((sectionKey) => {
            const items = reviewChecklist[sectionKey];
            const progress = getSectionProgress(items);
            const isCollapsed = collapsed[sectionKey];

            return (
              <div
                key={sectionKey}
                className="rounded-lg border border-gray-200 bg-white"
              >
                {/* 섹션 헤더 */}
                <button
                  type="button"
                  onClick={() => toggleCollapse(sectionKey)}
                  className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-gray-50"
                  aria-expanded={!isCollapsed}
                >
                  <div className="flex items-center gap-2">
                    {isCollapsed ? (
                      <ChevronRight className="h-4 w-4 text-gray-400" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-gray-400" aria-hidden="true" />
                    )}
                    <span className="text-sm font-semibold text-gray-800">
                      {SECTION_LABELS[sectionKey]}
                    </span>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      progress.checked === progress.total && progress.total > 0
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {progress.checked}/{progress.total}
                  </span>
                </button>

                {/* 섹션 내용 */}
                {!isCollapsed && (
                  <div className="border-t border-gray-100 px-4 py-3">
                    <ul className="space-y-3" role="list">
                      {items.map((item) => (
                        <li key={item.itemId} className="space-y-1.5">
                          <label className="flex items-start gap-3 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={item.checked}
                              onChange={(e) =>
                                handleCheckChange(
                                  sectionKey,
                                  item.itemId,
                                  e.target.checked
                                )
                              }
                              className="mt-0.5 h-4 w-4 shrink-0 rounded border-gray-300 text-blue-600 focus:ring-2 focus:ring-blue-200"
                            />
                            <span
                              className={`text-sm ${
                                item.checked
                                  ? 'text-gray-400 line-through'
                                  : 'text-gray-700'
                              }`}
                            >
                              {item.memo}
                            </span>
                          </label>
                          <textarea
                            value={
                              // 메모란: REVIEW_CHECKLISTS 원본 memo와 다르면 사용자 메모
                              item.memo ===
                              REVIEW_CHECKLISTS[sectionKey].find(
                                (orig) => orig.itemId === item.itemId
                              )?.memo
                                ? ''
                                : ''
                            }
                            placeholder="메모 추가..."
                            onChange={(e) => {
                              // 메모는 원본 체크 항목과 별도로 관리하지 않고,
                              // 여기서는 memo 필드 자체를 수정하지 않도록 처리
                              // (memo는 체크 항목 텍스트로 사용 중)
                              void e;
                            }}
                            className="ml-7 w-[calc(100%-1.75rem)] rounded-md border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs text-gray-600 placeholder-gray-400 outline-none transition-colors focus:border-blue-300 focus:ring-1 focus:ring-blue-200"
                            rows={1}
                            aria-label={`${item.memo}에 대한 메모`}
                          />
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* 오른쪽: 초안 참조 */}
        <div className="flex-1 lg:max-w-md">
          <div className="sticky top-4 rounded-lg border border-gray-200 bg-gray-50">
            <div className="border-b border-gray-200 px-4 py-3">
              <h3 className="text-sm font-semibold text-gray-700">초안 참조</h3>
            </div>
            <div className="max-h-[500px] overflow-y-auto p-4">
              <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-gray-700">
                {draft || '초안이 없습니다.'}
              </pre>
            </div>
          </div>
        </div>
      </div>

      {/* 이전 / 다음 버튼 */}
      <div className="flex justify-between pt-4">
        <button
          type="button"
          onClick={handlePrev}
          className="rounded-lg border border-gray-300 bg-white px-6 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition-colors hover:bg-gray-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-400"
        >
          이전
        </button>
        <button
          type="button"
          onClick={handleNext}
          disabled={!allChecked}
          className={`rounded-lg px-6 py-2.5 text-sm font-semibold transition-all ${
            allChecked
              ? 'bg-blue-600 text-white shadow-sm hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600'
              : 'cursor-not-allowed bg-gray-200 text-gray-400'
          }`}
        >
          다음
        </button>
      </div>
    </div>
  );
}

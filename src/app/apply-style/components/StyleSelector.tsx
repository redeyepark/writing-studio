'use client';

import Link from 'next/link';
import { Wand2, ChevronDown } from 'lucide-react';
import type { SavedStyle } from '@/types/style';

/** StyleSelector 컴포넌트 props */
interface StyleSelectorProps {
  /** 저장된 스타일 목록 */
  styles: SavedStyle[];
  /** 현재 선택된 스타일 ID */
  selectedStyleId: string;
  /** 스타일 선택 변경 핸들러 */
  onSelect: (styleId: string) => void;
}

/**
 * 스타일 선택 UI 컴포넌트.
 *
 * 저장된 스타일 목록을 드롭다운으로 표시하고,
 * 선택된 스타일의 요약 정보(종결어미, 톤, 어휘 수준)를 보여줍니다.
 * 스타일이 없는 경우 문체 분석 페이지로 안내합니다.
 */
export default function StyleSelector({
  styles,
  selectedStyleId,
  onSelect,
}: StyleSelectorProps) {
  // 현재 선택된 스타일 객체 조회
  const selectedStyle = styles.find((s) => s.id === selectedStyleId);

  return (
    <section>
      <h2 className="mb-3 text-sm font-semibold text-gray-700">
        1. 적용할 스타일 선택
      </h2>

      {styles.length === 0 ? (
        // 저장된 스타일이 없는 경우 안내
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <Wand2
            className="mx-auto h-10 w-10 text-gray-300"
            aria-hidden="true"
          />
          <p className="mt-3 text-sm font-medium text-gray-500">
            저장된 스타일이 없습니다.
          </p>
          <p className="mt-1 text-xs text-gray-400">
            먼저 문체를 분석하고 스타일을 저장하세요.
          </p>
          <Link
            href="/analyze"
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
          >
            문체 분석하러 가기
          </Link>
        </div>
      ) : (
        // 스타일 드롭다운
        <div className="relative">
          <select
            value={selectedStyleId}
            onChange={(e) => onSelect(e.target.value)}
            className="w-full appearance-none rounded-xl border border-gray-200 bg-white px-4 py-3 pr-10 text-sm font-medium text-gray-900 shadow-sm transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            aria-label="스타일 선택"
          >
            <option value="">스타일을 선택하세요</option>
            {styles.map((style) => (
              <option key={style.id} value={style.id}>
                {style.name}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
            aria-hidden="true"
          />
        </div>
      )}

      {/* 선택된 스타일 요약 */}
      {selectedStyle && (
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="inline-flex items-center rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700">
            종결어미: {selectedStyle.analysis.sentenceEndings.dominant}
          </span>
          <span className="inline-flex items-center rounded-lg bg-purple-50 px-3 py-1.5 text-xs font-medium text-purple-700">
            톤: {selectedStyle.analysis.tone.primary}
          </span>
          <span className="inline-flex items-center rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700">
            어휘 수준: {selectedStyle.analysis.vocabularyLevel.score}/5
          </span>
        </div>
      )}
    </section>
  );
}

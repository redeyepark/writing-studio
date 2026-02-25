'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Bookmark, Trash2, ChevronDown, ChevronUp, Plus, FileText, Wand2 } from 'lucide-react';
import { getSavedStyles, deleteStyle } from '@/lib/styles';
import type { SavedStyle } from '@/types/style';

function formatKoreanDate(isoString: string): string {
  const date = new Date(isoString);
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  return `${year}년 ${month}월 ${day}일`;
}

export default function StylesPage() {
  const [styles] = useState<SavedStyle[]>(() => getSavedStyles());
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsLoaded(true);
  }, []);

  const handleDelete = (id: string, name: string) => {
    const confirmed = window.confirm(`"${name}" 스타일을 삭제하시겠습니까?`);
    if (confirmed) {
      deleteStyle(id);
      if (expandedId === id) {
        setExpandedId(null);
      }
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedId(prev => (prev === id ? null : id));
  };

  const downloadAsMarkdown = (style: SavedStyle) => {
    const endings = Object.entries(style.analysis.sentenceEndings.distribution)
      .map(([ending, ratio]) => `| ${ending} | ${typeof ratio === 'number' && ratio <= 1 ? (ratio * 100).toFixed(1) : ratio}% |`)
      .join('\n');

    const content = `# ${style.name}

> 생성일: ${formatKoreanDate(style.createdAt)}

---

## 종결어미 패턴

- **주요 종결어미**: ${style.analysis.sentenceEndings.dominant}
- **일관성**: ${typeof style.analysis.sentenceEndings.consistency === 'number' && style.analysis.sentenceEndings.consistency <= 1 ? (style.analysis.sentenceEndings.consistency * 100).toFixed(1) : style.analysis.sentenceEndings.consistency}%

| 종결어미 | 비율 |
|----------|------|
${endings}

## 문장 길이

| 지표 | 값 |
|------|-----|
| 평균 | ${style.analysis.sentenceLength.average}어절 |
| 최소 | ${style.analysis.sentenceLength.min}어절 |
| 최대 | ${style.analysis.sentenceLength.max}어절 |

## 톤 분류

- **주요 톤**: ${style.analysis.tone.primary}
${style.analysis.tone.secondary.length > 0 ? `- **보조 톤**: ${style.analysis.tone.secondary.join(', ')}` : ''}
- **격식**: ${style.analysis.tone.formality === 'formal' ? '격식체' : '비격식체'}
- **전문성**: ${style.analysis.tone.professionalism === 'professional' ? '전문적' : '친근한'}

## 어휘 수준

- **점수**: ${style.analysis.vocabularyLevel.score}/5
- **전문 용어 비율**: ${(style.analysis.vocabularyLevel.technicalTermRatio * 100).toFixed(1)}%
${style.analysis.vocabularyLevel.examples.length > 0 ? `- **주요 용어**: ${style.analysis.vocabularyLevel.examples.join(', ')}` : ''}

---

${style.sourceText ? `> 원문 미리보기: "${style.sourceText}${style.sourceText.length >= 100 ? '...' : ''}"` : ''}
`;

    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${style.name}.md`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  };

  if (!isLoaded) {
    return null;
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      {/* 헤더 */}
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Bookmark className="h-6 w-6 text-gray-900" aria-hidden="true" />
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            저장된 스타일
          </h1>
        </div>
        <Link
          href="/analyze"
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          새 문체 분석하기
        </Link>
      </div>

      {/* 스타일 목록 */}
      {styles.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-12 text-center shadow-sm">
          <Bookmark className="mx-auto h-12 w-12 text-gray-300" aria-hidden="true" />
          <p className="mt-4 text-base font-medium text-gray-500">
            저장된 스타일이 없습니다.
          </p>
          <p className="mt-1 text-sm text-gray-400">
            문체 분석 후 스타일로 저장해보세요.
          </p>
          <Link
            href="/analyze"
            className="mt-6 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            문체 분석하러 가기
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {styles.map((style) => (
            <div
              key={style.id}
              className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
            >
              {/* 카드 헤더 */}
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h2 className="text-lg font-bold text-gray-900">
                    {style.name}
                  </h2>
                  <p className="mt-1 text-sm text-gray-400">
                    {formatKoreanDate(style.createdAt)}
                  </p>
                  {style.sourceText && (
                    <p className="mt-2 text-sm italic text-gray-400">
                      &ldquo;{style.sourceText}
                      {style.sourceText.length >= 100 ? '...' : ''}&rdquo;
                    </p>
                  )}
                </div>
                <div className="ml-4 flex items-center gap-1">
                  <Link
                    href={`/apply-style?id=${style.id}`}
                    className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-purple-50 hover:text-purple-500"
                    aria-label={`${style.name} 스타일 적용`}
                    title="스타일 적용"
                  >
                    <Wand2 className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <button
                    onClick={() => downloadAsMarkdown(style)}
                    className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-blue-50 hover:text-blue-500"
                    aria-label={`${style.name} Markdown 다운로드`}
                    title="Markdown 다운로드"
                  >
                    <FileText className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    onClick={() => handleDelete(style.id, style.name)}
                    className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500"
                    aria-label={`${style.name} 삭제`}
                    title="삭제"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* 주요 지표 요약 */}
              <div className="mt-4 flex flex-wrap gap-3">
                <span className="inline-flex items-center rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700">
                  종결어미: {style.analysis.sentenceEndings.dominant}
                </span>
                <span className="inline-flex items-center rounded-lg bg-green-50 px-3 py-1.5 text-xs font-medium text-green-700">
                  평균 문장길이: {style.analysis.sentenceLength.average}어절
                </span>
                <span className="inline-flex items-center rounded-lg bg-purple-50 px-3 py-1.5 text-xs font-medium text-purple-700">
                  톤: {style.analysis.tone.primary}
                </span>
                <span className="inline-flex items-center rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700">
                  어휘 수준: {style.analysis.vocabularyLevel.score}/5
                </span>
              </div>

              {/* 상세 보기 토글 */}
              <button
                onClick={() => toggleExpand(style.id)}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 transition-colors hover:text-blue-700"
              >
                {expandedId === style.id ? (
                  <>
                    <ChevronUp className="h-4 w-4" aria-hidden="true" />
                    접기
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-4 w-4" aria-hidden="true" />
                    상세 보기
                  </>
                )}
              </button>

              {/* 상세 정보 */}
              {expandedId === style.id && (
                <div className="mt-4 space-y-4 border-t border-gray-100 pt-4">
                  {/* 종결어미 분포 */}
                  <div>
                    <h3 className="text-sm font-semibold text-gray-700">
                      종결어미 분포
                    </h3>
                    <div className="mt-2 space-y-1.5">
                      {Object.entries(style.analysis.sentenceEndings.distribution).map(
                        ([ending, count]) => (
                          <div
                            key={ending}
                            className="flex items-center justify-between text-sm"
                          >
                            <span className="text-gray-600">{ending}</span>
                            <span className="font-medium text-gray-900">
                              {count}%
                            </span>
                          </div>
                        )
                      )}
                    </div>
                    <p className="mt-2 text-xs text-gray-400">
                      일관성: {style.analysis.sentenceEndings.consistency}%
                    </p>
                  </div>

                  {/* 문장 길이 */}
                  <div>
                    <h3 className="text-sm font-semibold text-gray-700">
                      문장 길이
                    </h3>
                    <div className="mt-2 grid grid-cols-3 gap-3">
                      <div className="rounded-lg bg-gray-50 p-3 text-center">
                        <p className="text-xs text-gray-400">최소</p>
                        <p className="text-sm font-semibold text-gray-900">
                          {style.analysis.sentenceLength.min}어절
                        </p>
                      </div>
                      <div className="rounded-lg bg-gray-50 p-3 text-center">
                        <p className="text-xs text-gray-400">평균</p>
                        <p className="text-sm font-semibold text-gray-900">
                          {style.analysis.sentenceLength.average}어절
                        </p>
                      </div>
                      <div className="rounded-lg bg-gray-50 p-3 text-center">
                        <p className="text-xs text-gray-400">최대</p>
                        <p className="text-sm font-semibold text-gray-900">
                          {style.analysis.sentenceLength.max}어절
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* 톤 */}
                  <div>
                    <h3 className="text-sm font-semibold text-gray-700">톤</h3>
                    <div className="mt-2 space-y-1.5 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">주요 톤</span>
                        <span className="font-medium text-gray-900">
                          {style.analysis.tone.primary}
                        </span>
                      </div>
                      {style.analysis.tone.secondary.length > 0 && (
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">보조 톤</span>
                          <span className="font-medium text-gray-900">
                            {style.analysis.tone.secondary.join(', ')}
                          </span>
                        </div>
                      )}
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">격식</span>
                        <span className="font-medium text-gray-900">
                          {style.analysis.tone.formality === 'formal'
                            ? '격식체'
                            : '비격식체'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">전문성</span>
                        <span className="font-medium text-gray-900">
                          {style.analysis.tone.professionalism === 'professional'
                            ? '전문적'
                            : '친근한'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* 어휘 수준 */}
                  <div>
                    <h3 className="text-sm font-semibold text-gray-700">
                      어휘 수준
                    </h3>
                    <div className="mt-2 space-y-1.5 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">점수</span>
                        <span className="font-medium text-gray-900">
                          {style.analysis.vocabularyLevel.score}/5
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">전문 용어 비율</span>
                        <span className="font-medium text-gray-900">
                          {(style.analysis.vocabularyLevel.technicalTermRatio * 100).toFixed(1)}%
                        </span>
                      </div>
                      {style.analysis.vocabularyLevel.examples.length > 0 && (
                        <div>
                          <span className="text-gray-600">주요 용어: </span>
                          <span className="font-medium text-gray-900">
                            {style.analysis.vocabularyLevel.examples.join(', ')}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

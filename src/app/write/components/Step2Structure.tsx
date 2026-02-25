'use client';

import { useEffect, useState } from 'react';
import {
  Plus,
  X,
  ChevronUp,
  ChevronDown,
  AlertCircle,
  List,
} from 'lucide-react';
import type { OutlineItem } from '@/types/writing';
import { useWritingContext } from '../context';
import { OUTLINE_TEMPLATES } from '@/lib/constants';

let nextItemId = 1;

function generateItemId(): string {
  return `outline-custom-${nextItemId++}-${Date.now()}`;
}

export default function Step2Structure() {
  const {
    outline,
    contentType,
    setOutline,
    handleNext,
    handlePrev,
  } = useWritingContext();
  const [errors, setErrors] = useState<Record<string, string>>({});

  // 마운트 시 기본 템플릿 로드 (아웃라인이 비어있는 경우만)
  useEffect(() => {
    if (outline.length === 0 && contentType) {
      const template = OUTLINE_TEMPLATES[contentType];
      if (template) {
        const items = template.map((item, index) => ({
          ...item,
          id: generateItemId(),
          order: index + 1,
        }));
        setOutline(items);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function updateOutline(newItems: OutlineItem[]) {
    const reordered = newItems.map((item, index) => ({
      ...item,
      order: index + 1,
    }));
    setOutline(reordered);
    if (errors.outline) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.outline;
        return next;
      });
    }
  }

  function handleTextChange(id: string, text: string) {
    const newItems = outline.map((item) =>
      item.id === id ? { ...item, text } : item
    );
    updateOutline(newItems);
  }

  function handleAddItem() {
    const newItem: OutlineItem = {
      id: generateItemId(),
      text: '',
      order: outline.length + 1,
    };
    updateOutline([...outline, newItem]);
  }

  function handleRemoveItem(id: string) {
    if (outline.length <= 1) {
      return;
    }
    const newItems = outline.filter((item) => item.id !== id);
    updateOutline(newItems);
  }

  function handleMoveUp(index: number) {
    if (index <= 0) return;
    const newItems = [...outline];
    [newItems[index - 1], newItems[index]] = [
      newItems[index],
      newItems[index - 1],
    ];
    updateOutline(newItems);
  }

  function handleMoveDown(index: number) {
    if (index >= outline.length - 1) return;
    const newItems = [...outline];
    [newItems[index], newItems[index + 1]] = [
      newItems[index + 1],
      newItems[index],
    ];
    updateOutline(newItems);
  }

  function validate(): boolean {
    const newErrors: Record<string, string> = {};

    if (outline.length === 0) {
      newErrors.outline = '아웃라인 항목을 최소 1개 이상 추가해주세요.';
    } else {
      const hasValidItem = outline.some(
        (item) => item.text.trim() !== ''
      );
      if (!hasValidItem) {
        newErrors.outline = '내용이 입력된 항목이 최소 1개 이상 필요합니다.';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function onNext() {
    if (validate()) {
      handleNext();
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-gray-900">구조 설계</h2>
        <p className="mt-1 text-sm text-gray-500">
          글의 아웃라인을 구성합니다. 항목을 추가, 삭제, 순서 변경할 수 있습니다.
        </p>
      </div>

      {/* 아웃라인 편집 영역 */}
      <div className="space-y-3">
        <label className="block text-sm font-semibold text-gray-800">
          아웃라인 항목 <span className="text-red-500">*</span>
        </label>

        <ul className="space-y-2" role="list" aria-label="아웃라인 항목 목록">
          {outline.map((item, index) => (
            <li
              key={item.id}
              className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white p-2 transition-colors hover:border-gray-300"
            >
              {/* 순서 번호 */}
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-gray-100 text-xs font-bold text-gray-500">
                {index + 1}
              </span>

              {/* 텍스트 입력 */}
              <input
                type="text"
                value={item.text}
                onChange={(e) => handleTextChange(item.id, e.target.value)}
                placeholder={`${index + 1}번 항목 내용을 입력하세요`}
                className="min-w-0 flex-1 rounded-md border-0 bg-transparent px-2 py-1.5 text-sm text-gray-900 placeholder-gray-400 outline-none focus:ring-0"
                aria-label={`아웃라인 ${index + 1}번 항목`}
              />

              {/* 위로 이동 */}
              <button
                type="button"
                onClick={() => handleMoveUp(index)}
                disabled={index === 0}
                className={`rounded-md p-1.5 transition-colors ${
                  index === 0
                    ? 'cursor-not-allowed text-gray-200'
                    : 'text-gray-400 hover:bg-gray-100 hover:text-gray-600'
                }`}
                aria-label={`${index + 1}번 항목 위로 이동`}
              >
                <ChevronUp className="h-4 w-4" aria-hidden="true" />
              </button>

              {/* 아래로 이동 */}
              <button
                type="button"
                onClick={() => handleMoveDown(index)}
                disabled={index === outline.length - 1}
                className={`rounded-md p-1.5 transition-colors ${
                  index === outline.length - 1
                    ? 'cursor-not-allowed text-gray-200'
                    : 'text-gray-400 hover:bg-gray-100 hover:text-gray-600'
                }`}
                aria-label={`${index + 1}번 항목 아래로 이동`}
              >
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              </button>

              {/* 삭제 */}
              <button
                type="button"
                onClick={() => handleRemoveItem(item.id)}
                disabled={outline.length <= 1}
                className={`rounded-md p-1.5 transition-colors ${
                  outline.length <= 1
                    ? 'cursor-not-allowed text-gray-200'
                    : 'text-gray-400 hover:bg-red-50 hover:text-red-500'
                }`}
                aria-label={`${index + 1}번 항목 삭제`}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>

        {/* 항목 추가 버튼 */}
        <button
          type="button"
          onClick={handleAddItem}
          className="flex w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-300 px-4 py-3 text-sm font-medium text-gray-500 transition-colors hover:border-blue-400 hover:bg-blue-50 hover:text-blue-600"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          항목 추가
        </button>

        {errors.outline && (
          <p
            className="flex items-center gap-1 text-xs text-red-600"
            role="alert"
          >
            <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
            {errors.outline}
          </p>
        )}
      </div>

      {/* 미리보기 */}
      {outline.length > 0 &&
        outline.some((item) => item.text.trim() !== '') && (
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-5">
            <div className="mb-3 flex items-center gap-2">
              <List className="h-4 w-4 text-gray-500" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-gray-700">
                아웃라인 미리보기
              </h3>
            </div>
            <ol className="space-y-2 pl-1">
              {outline
                .filter((item) => item.text.trim() !== '')
                .map((item, index) => (
                  <li key={item.id} className="flex items-start gap-3 text-sm">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[10px] font-bold text-blue-700">
                      {index + 1}
                    </span>
                    <span className="text-gray-800">{item.text}</span>
                  </li>
                ))}
            </ol>
          </div>
        )}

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
          onClick={onNext}
          className="rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          다음
        </button>
      </div>
    </div>
  );
}

'use client';

import { useState } from 'react';
import { AlertCircle, ChevronDown } from 'lucide-react';
import type { WritingSession } from '@/types/writing';
import { useWritingContext } from '../context';
import { CONTENT_TYPES } from '@/lib/constants';

const AUDIENCE_OPTIONS = [
  '일반 대중',
  'IT 종사자',
  '마케팅 담당자',
  '경영진/의사결정자',
  '초보자/입문자',
  '전문가/실무자',
] as const;

export default function Step1Purpose() {
  const {
    purpose,
    audience,
    channel,
    contentType,
    setPurpose,
    setAudience,
    setChannel,
    setContentType,
    handleNext,
  } = useWritingContext();

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isCustomAudience, setIsCustomAudience] = useState(
    audience !== '' && !AUDIENCE_OPTIONS.includes(audience as typeof AUDIENCE_OPTIONS[number])
  );

  function validate(): boolean {
    const newErrors: Record<string, string> = {};

    if (!purpose.trim()) {
      newErrors.purpose = '목적을 입력해주세요.';
    }
    if (!audience.trim()) {
      newErrors.audience = '대상 독자를 선택해주세요.';
    }
    if (!channel.trim()) {
      newErrors.channel = '채널을 선택해주세요.';
    }
    if (!contentType) {
      newErrors.contentType = '콘텐츠 유형을 선택해주세요.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function onNext() {
    if (validate()) {
      handleNext();
    }
  }

  function handleAudienceChange(value: string) {
    if (value === '기타') {
      setIsCustomAudience(true);
      setAudience('');
    } else {
      setIsCustomAudience(false);
      setAudience(value);
    }
    if (errors.audience) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.audience;
        return next;
      });
    }
  }

  function handleChannelSelect(channelValue: string, contentTypeValue: string) {
    setChannel(channelValue);
    setContentType(contentTypeValue as WritingSession["contentType"]);
    if (errors.channel) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.channel;
        return next;
      });
    }
    if (errors.contentType) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.contentType;
        return next;
      });
    }
  }

  const allFilled =
    purpose.trim() !== '' &&
    audience.trim() !== '' &&
    channel.trim() !== '' &&
    contentType !== undefined;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-gray-900">목적 정의</h2>
        <p className="mt-1 text-sm text-gray-500">
          글의 목적, 대상 독자, 채널을 설정합니다.
        </p>
      </div>

      {/* 목적 */}
      <fieldset>
        <label
          htmlFor="purpose"
          className="block text-sm font-semibold text-gray-800"
        >
          목적 <span className="text-red-500">*</span>
        </label>
        <input
          id="purpose"
          type="text"
          value={purpose}
          onChange={(e) => {
            setPurpose(e.target.value);
            if (errors.purpose) {
              setErrors((prev) => {
                const next = { ...prev };
                delete next.purpose;
                return next;
              });
            }
          }}
          placeholder="이 글의 목적을 입력하세요 (예: 제품 소개, 시장 분석)"
          className={`mt-2 w-full rounded-lg border px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 outline-none transition-colors focus:ring-2 ${
            errors.purpose
              ? 'border-red-300 focus:border-red-500 focus:ring-red-200'
              : 'border-gray-300 focus:border-blue-500 focus:ring-blue-200'
          }`}
          aria-invalid={!!errors.purpose}
          aria-describedby={errors.purpose ? 'purpose-error' : undefined}
        />
        {errors.purpose && (
          <p
            id="purpose-error"
            className="mt-1.5 flex items-center gap-1 text-xs text-red-600"
            role="alert"
          >
            <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
            {errors.purpose}
          </p>
        )}
      </fieldset>

      {/* 대상 독자 */}
      <fieldset>
        <label
          htmlFor="audience"
          className="block text-sm font-semibold text-gray-800"
        >
          대상 독자 <span className="text-red-500">*</span>
        </label>
        <div className="relative mt-2">
          <select
            id="audience"
            value={
              isCustomAudience
                ? '기타'
                : AUDIENCE_OPTIONS.includes(audience as typeof AUDIENCE_OPTIONS[number])
                  ? audience
                  : ''
            }
            onChange={(e) => handleAudienceChange(e.target.value)}
            className={`w-full appearance-none rounded-lg border bg-white px-4 py-2.5 pr-10 text-sm text-gray-900 outline-none transition-colors focus:ring-2 ${
              errors.audience
                ? 'border-red-300 focus:border-red-500 focus:ring-red-200'
                : 'border-gray-300 focus:border-blue-500 focus:ring-blue-200'
            }`}
            aria-invalid={!!errors.audience}
            aria-describedby={errors.audience ? 'audience-error' : undefined}
          >
            <option value="" disabled>
              대상 독자를 선택하세요
            </option>
            {AUDIENCE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
            <option value="기타">기타 (직접 입력)</option>
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
            aria-hidden="true"
          />
        </div>

        {isCustomAudience && (
          <input
            type="text"
            value={audience}
            onChange={(e) => {
              setAudience(e.target.value);
              if (errors.audience) {
                setErrors((prev) => {
                  const next = { ...prev };
                  delete next.audience;
                  return next;
                });
              }
            }}
            placeholder="대상 독자를 직접 입력하세요"
            className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
            aria-label="대상 독자 직접 입력"
          />
        )}

        {errors.audience && (
          <p
            id="audience-error"
            className="mt-1.5 flex items-center gap-1 text-xs text-red-600"
            role="alert"
          >
            <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
            {errors.audience}
          </p>
        )}
      </fieldset>

      {/* 채널 */}
      <fieldset>
        <legend className="block text-sm font-semibold text-gray-800">
          채널 <span className="text-red-500">*</span>
        </legend>
        <p className="mt-1 text-xs text-gray-500">
          글이 발행될 채널을 선택하면 콘텐츠 유형이 자동 설정됩니다.
        </p>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {CONTENT_TYPES.map((ct) => {
            const isSelected = channel === ct.value;
            return (
              <button
                key={ct.value}
                type="button"
                onClick={() => handleChannelSelect(ct.value, ct.value)}
                className={`rounded-lg border-2 px-4 py-3 text-left transition-all ${
                  isSelected
                    ? 'border-blue-500 bg-blue-50 shadow-sm'
                    : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50'
                }`}
                aria-pressed={isSelected}
              >
                <span
                  className={`block text-sm font-semibold ${
                    isSelected ? 'text-blue-700' : 'text-gray-800'
                  }`}
                >
                  {ct.label}
                </span>
                <span
                  className={`mt-0.5 block text-xs ${
                    isSelected ? 'text-blue-600' : 'text-gray-500'
                  }`}
                >
                  {ct.description}
                </span>
              </button>
            );
          })}
        </div>
        {errors.channel && (
          <p
            className="mt-1.5 flex items-center gap-1 text-xs text-red-600"
            role="alert"
          >
            <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
            {errors.channel}
          </p>
        )}
      </fieldset>

      {/* 콘텐츠 유형 */}
      <fieldset>
        <legend className="block text-sm font-semibold text-gray-800">
          콘텐츠 유형 <span className="text-red-500">*</span>
        </legend>
        <p className="mt-1 text-xs text-gray-500">
          채널 선택 시 자동 설정되지만, 필요하면 변경할 수 있습니다.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {CONTENT_TYPES.map((ct) => {
            const isSelected = contentType === ct.value;
            return (
              <button
                key={ct.value}
                type="button"
                onClick={() => {
                  setContentType(ct.value);
                  if (errors.contentType) {
                    setErrors((prev) => {
                      const next = { ...prev };
                      delete next.contentType;
                      return next;
                    });
                  }
                }}
                className={`rounded-full border px-4 py-1.5 text-xs font-medium transition-all ${
                  isSelected
                    ? 'border-blue-500 bg-blue-600 text-white shadow-sm'
                    : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:bg-gray-50'
                }`}
                aria-pressed={isSelected}
              >
                {ct.label}
              </button>
            );
          })}
        </div>
        {errors.contentType && (
          <p
            className="mt-1.5 flex items-center gap-1 text-xs text-red-600"
            role="alert"
          >
            <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
            {errors.contentType}
          </p>
        )}
      </fieldset>

      {/* 다음 버튼 */}
      <div className="flex justify-end pt-4">
        <button
          type="button"
          onClick={onNext}
          disabled={!allFilled}
          className={`rounded-lg px-6 py-2.5 text-sm font-semibold transition-all ${
            allFilled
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

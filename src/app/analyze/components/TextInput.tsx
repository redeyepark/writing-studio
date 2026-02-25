'use client';

import { useState, useEffect, useRef } from 'react';
import { Loader2, Send, Upload } from 'lucide-react';

interface TextInputProps {
  onAnalyze: (text: string) => void;
  isLoading: boolean;
  initialText?: string;
}

const MIN_CHARS = 50;

export default function TextInput({ onAnalyze, isLoading, initialText }: TextInputProps) {
  const [text, setText] = useState('');
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialText && text === '') {
      setText(initialText);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialText]);
  const charCount = text.length;
  const isValid = charCount >= MIN_CHARS;

  const handleFileUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const content = reader.result as string;
      setText(content);
      setFileName(file.name);
    };
    reader.readAsText(file, 'UTF-8');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isValid && !isLoading) {
      onAnalyze(text);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-2 flex items-center justify-between">
          <label
            htmlFor="analysis-text"
            className="block text-sm font-medium text-gray-700"
          >
            분석할 텍스트
          </label>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-50 hover:text-gray-900"
            disabled={isLoading}
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            파일 업로드
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".md,.txt,.markdown"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                handleFileUpload(file);
                e.target.value = '';
              }
            }}
          />
        </div>
        <textarea
          id="analysis-text"
          rows={6}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setFileName(null);
          }}
          placeholder="분석할 텍스트를 입력하세요. (최소 50자)"
          className="w-full resize-y rounded-lg border border-gray-300 bg-gray-50 px-4 py-3 text-gray-900 placeholder-gray-400 transition-colors focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          disabled={isLoading}
          aria-describedby="char-count-info"
        />
        <div className="mt-3 flex items-center justify-between">
          <div id="char-count-info" className="flex items-center gap-2">
            {fileName && (
              <span className="text-sm text-gray-500">{fileName} · </span>
            )}
            <span
              className={`text-sm ${
                charCount > 0 && !isValid ? 'text-red-500' : 'text-gray-500'
              }`}
            >
              {charCount}자
            </span>
            {charCount > 0 && !isValid && (
              <span className="text-sm text-red-500">
                (최소 {MIN_CHARS}자 이상 입력해주세요)
              </span>
            )}
          </div>
          <button
            type="submit"
            disabled={!isValid || isLoading}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                분석 중...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" aria-hidden="true" />
                분석하기
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}

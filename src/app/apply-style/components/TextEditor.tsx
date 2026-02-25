'use client';

import { useCallback, useState } from 'react';
import { Upload, FileText } from 'lucide-react';

/** TextEditor 컴포넌트 props */
interface TextEditorProps {
  /** 현재 텍스트 내용 */
  text: string;
  /** 현재 파일 이름 (파일 업로드 시) */
  fileName: string;
  /** 텍스트 변경 핸들러 */
  onTextChange: (text: string) => void;
  /** 파일 업로드 핸들러 (파일 내용과 파일 이름 전달) */
  onFileUpload: (content: string, fileName: string) => void;
  /** 에러 발생 시 핸들러 */
  onError: (message: string) => void;
}

/**
 * 텍스트 입력 및 파일 업로드 컴포넌트.
 *
 * 두 가지 입력 모드를 제공합니다:
 * - 파일 모드: 드래그 앤 드롭 또는 클릭으로 .md/.txt 파일 업로드
 * - 텍스트 모드: 텍스트 영역에 직접 입력
 */
export default function TextEditor({
  text,
  fileName,
  onTextChange,
  onFileUpload,
  onError,
}: TextEditorProps) {
  // 입력 모드 상태 (파일/텍스트)는 이 컴포넌트 내부에서 관리
  const [inputMode, setInputMode] = useState<'file' | 'text'>('file');
  const [isDragOver, setIsDragOver] = useState(false);

  // 파일 읽기 유틸리티
  const readFile = useCallback(
    (file: File) => {
      const validExtensions = ['.md', '.txt'];
      const ext = file.name
        .substring(file.name.lastIndexOf('.'))
        .toLowerCase();
      if (!validExtensions.includes(ext)) {
        onError('.md 또는 .txt 파일만 업로드할 수 있습니다.');
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        onFileUpload(content, file.name);
      };
      reader.onerror = () => {
        onError('파일을 읽는 중 오류가 발생했습니다.');
      };
      reader.readAsText(file, 'utf-8');
    },
    [onFileUpload, onError]
  );

  // 파일 선택 핸들러
  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) readFile(file);
    },
    [readFile]
  );

  // 드래그 앤 드롭 핸들러
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      const file = e.dataTransfer.files?.[0];
      if (file) readFile(file);
    },
    [readFile]
  );

  return (
    <section>
      <h2 className="mb-3 text-sm font-semibold text-gray-700">
        2. 변환할 텍스트 입력
      </h2>

      {/* 입력 모드 탭 */}
      <div className="mb-3 flex gap-2">
        <button
          type="button"
          onClick={() => setInputMode('file')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
            inputMode === 'file'
              ? 'bg-gray-900 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          <Upload className="h-4 w-4" aria-hidden="true" />
          파일 업로드
        </button>
        <button
          type="button"
          onClick={() => setInputMode('text')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
            inputMode === 'text'
              ? 'bg-gray-900 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          <FileText className="h-4 w-4" aria-hidden="true" />
          직접 입력
        </button>
      </div>

      {inputMode === 'file' ? (
        <>
          {/* 드래그 앤 드롭 영역 */}
          <label
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-10 transition-colors ${
              isDragOver
                ? 'border-blue-400 bg-blue-50'
                : 'border-gray-200 bg-gray-50 hover:border-gray-300 hover:bg-gray-100'
            }`}
          >
            <Upload
              className={`h-8 w-8 ${isDragOver ? 'text-blue-500' : 'text-gray-400'}`}
              aria-hidden="true"
            />
            <p className="mt-3 text-sm font-medium text-gray-600">
              파일을 여기에 끌어다 놓거나 클릭하여 선택
            </p>
            <p className="mt-1 text-xs text-gray-400">.md, .txt 파일 지원</p>
            <input
              type="file"
              accept=".md,.txt"
              onChange={handleFileChange}
              className="hidden"
              aria-label="파일 업로드"
            />
          </label>

          {/* 업로드된 파일 정보 */}
          {fileName && (
            <div className="mt-3 flex items-center gap-2 rounded-lg bg-green-50 px-4 py-2.5">
              <FileText
                className="h-4 w-4 text-green-600"
                aria-hidden="true"
              />
              <span className="text-sm font-medium text-green-700">
                {fileName}
              </span>
              <span className="text-xs text-green-500">
                ({text.length.toLocaleString()}자)
              </span>
            </div>
          )}
        </>
      ) : (
        /* 직접 입력 텍스트 영역 */
        <textarea
          value={text}
          onChange={(e) => onTextChange(e.target.value)}
          placeholder="변환할 텍스트를 여기에 붙여넣으세요..."
          rows={10}
          className="w-full resize-y rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 shadow-sm placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          aria-label="변환할 텍스트"
        />
      )}

      {/* 텍스트가 있을 때 글자 수 표시 (직접 입력 모드) */}
      {inputMode === 'text' && text.length > 0 && (
        <p className="mt-1 text-right text-xs text-gray-400">
          {text.length.toLocaleString()}자
        </p>
      )}
    </section>
  );
}

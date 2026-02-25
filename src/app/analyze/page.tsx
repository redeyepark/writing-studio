'use client';

import { useState, useEffect } from 'react';
import { BarChart3, AlertCircle, RefreshCw, Bookmark } from 'lucide-react';
import { StyleAnalysisResult } from '@/types/analysis';
import { saveStyle } from '@/lib/styles';
import type { SavedStyle } from '@/types/style';
import TextInput from './components/TextInput';
import EndingChart from './components/EndingChart';
import LengthChart from './components/LengthChart';
import ToneDisplay from './components/ToneDisplay';
import VocabGauge from './components/VocabGauge';

export default function AnalyzePage() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<StyleAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [initialText, setInitialText] = useState<string | undefined>(undefined);
  const [analyzedText, setAnalyzedText] = useState('');
  const [styleName, setStyleName] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const saved = sessionStorage.getItem('analyzeText');
    if (saved) {
      setInitialText(saved);
      sessionStorage.removeItem('analyzeText');
    }
  }, []);

  const handleAnalyze = async (text: string) => {
    setIsLoading(true);
    setError(null);
    setResult(null);
    setAnalyzedText(text);
    setSaved(false);
    setStyleName('');

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || '분석 중 오류가 발생했습니다.');
      }

      setResult(data.result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : '분석 중 알 수 없는 오류가 발생했습니다. 다시 시도해주세요.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <div className="mb-8 flex items-center gap-3">
        <BarChart3 className="h-6 w-6 text-gray-900" aria-hidden="true" />
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
          문체 분석
        </h1>
      </div>

      <TextInput onAnalyze={handleAnalyze} isLoading={isLoading} initialText={initialText} />

      {/* 오류 표시 */}
      {error && (
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
          <AlertCircle
            className="mt-0.5 h-5 w-5 shrink-0 text-red-500"
            aria-hidden="true"
          />
          <div className="flex-1">
            <p className="text-sm font-medium text-red-800">{error}</p>
            <button
              onClick={() => setError(null)}
              className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-red-600 hover:text-red-700"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              다시 시도
            </button>
          </div>
        </div>
      )}

      {/* 분석 결과 대시보드 */}
      {result && (
        <div className="mt-8">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">
            분석 결과
          </h2>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <EndingChart data={result.sentenceEndings} />
            </div>
            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <LengthChart data={result.sentenceLength} />
            </div>
            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <ToneDisplay data={result.tone} />
            </div>
            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <VocabGauge data={result.vocabularyLevel} />
            </div>
          </div>

          {/* 스타일로 저장 */}
          <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Bookmark className="h-5 w-5 text-gray-700" aria-hidden="true" />
              <h3 className="text-base font-semibold text-gray-900">
                스타일로 저장
              </h3>
            </div>
            {saved ? (
              <p className="text-sm font-medium text-green-600">
                저장되었습니다!
              </p>
            ) : (
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  value={styleName}
                  onChange={(e) => setStyleName(e.target.value)}
                  placeholder="스타일 이름을 입력하세요"
                  className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                <button
                  onClick={() => {
                    if (!styleName.trim() || !result) return;
                    const id =
                      typeof crypto !== 'undefined' && crypto.randomUUID
                        ? crypto.randomUUID()
                        : `style-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
                    const newStyle: SavedStyle = {
                      id,
                      name: styleName.trim(),
                      createdAt: new Date().toISOString(),
                      sourceText: analyzedText.slice(0, 100),
                      analysis: result,
                    };
                    saveStyle(newStyle);
                    setSaved(true);
                    setTimeout(() => setSaved(false), 2000);
                  }}
                  disabled={!styleName.trim()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Bookmark className="h-4 w-4" aria-hidden="true" />
                  스타일로 저장
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

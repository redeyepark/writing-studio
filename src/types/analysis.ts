export interface StyleAnalysisResult {
  sentenceEndings: {
    dominant: string;
    distribution: Record<string, number>;
    consistency: number;
  };
  sentenceLength: {
    average: number;
    min: number;
    max: number;
    distribution: number[];
  };
  tone: {
    primary: string;
    secondary: string[];
    formality: 'formal' | 'informal';
    professionalism: 'professional' | 'friendly';
  };
  vocabularyLevel: {
    score: number;
    technicalTermRatio: number;
    examples: string[];
  };
}

export interface AnalyzeRequest {
  text: string;
}

export interface AnalyzeResponse {
  result: StyleAnalysisResult;
}

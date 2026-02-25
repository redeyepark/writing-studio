import { StyleAnalysisResult } from './analysis';

export interface SavedStyle {
  id: string;
  name: string;
  createdAt: string; // ISO date string
  sourceText: string; // first 100 chars of analyzed text (for reference)
  analysis: StyleAnalysisResult;
}

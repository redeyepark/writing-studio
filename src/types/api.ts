import { ContentType, OutlineItem, ReviewNote } from './writing';
import { StyleAnalysisResult } from './analysis';

export interface DraftRequest {
  purpose: string;
  audience: string;
  channel: string;
  contentType: ContentType;
  outline: OutlineItem[];
}

export interface RewriteRequest {
  originalDraft: string;
  reviewNotes: ReviewNote[];
  focus: 'structure' | 'sentence' | 'channel';
}

export interface ApplyStyleRequest {
  text: string;
  styleAnalysis: StyleAnalysisResult;
  styleName: string;
}

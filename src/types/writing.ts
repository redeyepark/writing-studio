export type ContentType =
  | 'blog'
  | 'newsletter'
  | 'column'
  | 'report'
  | 'press-release'
  | 'sns-longform';

export interface OutlineItem {
  id: string;
  text: string;
  order: number;
}

export interface ReviewNote {
  itemId: string;
  checked: boolean;
  memo: string;
}

export interface ReviewChecklist {
  structure: ReviewNote[];
  sentence: ReviewNote[];
  channel: ReviewNote[];
}

export interface WritingSession {
  id: string;
  step: 1 | 2 | 3 | 4 | 5;
  purpose: string;
  audience: string;
  channel: string;
  contentType: ContentType;
  outline: OutlineItem[];
  draft: string;
  reviewChecklist: ReviewChecklist;
  finalOutput: string;
  title: string;
}

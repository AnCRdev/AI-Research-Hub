
export interface Paper {
  id: string;
  title: string;
  summary: string;
  score: number;
  pdfUrl: string;
  publishedDate?: string;
  authors?: string[];
  difficulty?: string;
  prerequisites?: string[];
  whyRead?: string;
  isDetailed?: boolean;
}

export enum ProcessState {
  IDLE = 'IDLE',
  SCANNING = 'SCANNING',
  FILTERING = 'FILTERING',
  SAVING = 'SAVING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}

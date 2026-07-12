export interface Priority {
  name: string;
  weight: number; // 1 to 5
}

export interface DecisionOption {
  name: string;
}

export interface ProCon {
  id: string;
  text: string;
  type: 'pro' | 'con';
  impact: 'high' | 'medium' | 'low';
  scoreContribution: number; // e.g. +10 or -10
  optionIndex: number; // index of the option it belongs to (e.g., 0, 1)
  category?: string;
}

export interface SWOT {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
}

export interface OptionRating {
  optionName: string;
  rating: number; // 1 to 5
  comment: string;
}

export interface ComparisonCriterion {
  criteria: string;
  optionRatings: OptionRating[];
}

export interface Verdict {
  recommendation: string; // The recommended option name or choice
  summary: string; // Brief executive summary of the decision
  score: number; // 0 to 100 representing the strength of the recommendation
  keyFactors: string[]; // 3-4 bullet points of crucial deciding factors
}

export interface AnalysisResult {
  verdict: Verdict;
  prosCons: ProCon[];
  swot: SWOT;
  comparison: ComparisonCriterion[];
}

export interface Decision {
  id: string;
  title: string;
  description?: string;
  options: string[]; // Options being compared (e.g. Yes/No, or Option A, Option B)
  priorities: Priority[]; // User priorities
  status: 'draft' | 'analyzing' | 'completed' | 'error';
  errorMessage?: string;
  createdAt: string;
  analysis?: AnalysisResult;
}

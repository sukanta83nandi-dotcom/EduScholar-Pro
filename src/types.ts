export enum AssetType {
  BEST_PRACTICES = "BEST_PRACTICES",
  CHECKLIST = "CHECKLIST",
  TEMPLATES = "TEMPLATES",
  SOP = "SOP",
  MOCK_INTERVIEW = "MOCK_INTERVIEW",
  QUIZ = "QUIZ",
  CASE_STUDY = "CASE_STUDY",
}

export interface ClarificationResponse {
  isAllowed: boolean;
  refusalMessage: string;
  pivotedQuery: string;
  questions: string[];
}

export interface AcademicProject {
  id: string;
  timestamp: string;
  originalQuery: string;
  pivotedQuery: string;
  answers: Record<string, string>;
  generatedAssets: Record<string, string>; // Maps AssetType -> markdown text
  checklistState?: Record<string, boolean>; // Track custom checklist checks
  sandboxState?: Record<string, string>; // Persist modified sandbox files
  mockInterviewState?: any; // Track interactive oral defense answers & submissions
  translatedAssets?: Record<string, string>; // Maps AssetType -> translated markdown text (if BN)
  academicFile?: {
    name: string;
    size: string;
    type: string;
    parsedContent: string;
  };
}

export interface PredefinedExample {
  title: string;
  query: string;
  category: "Computer Science" | "Medicine & Biology" | "Engineering" | "Economics & Finance";
}

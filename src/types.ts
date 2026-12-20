export type LanguageCode = 'en' | 'kn' | 'hi';

export type TextScale = 'normal' | 'large' | 'xlarge';

export type FeatureId =
  | 'overview'
  | 'assistant'
  | 'schemes'
  | 'simplifier'
  | 'health'
  | 'intent';

export type IntentType =
  | 'government_schemes'
  | 'general_assistance'
  | 'health_information'
  | 'emergency';

export interface IntentScores {
  government_schemes: number;
  general_assistance: number;
  health_information: number;
  emergency: number;
}

export interface IntentResult {
  intent: IntentType;
  confidence: number;
  detectedLanguage: string;
  urgentRiskLevel: 'low' | 'medium' | 'high';
  suggestedFeature: string;
  reasoning: string;
  recommendedAction: string;
  extractedEntities: string[];
  scores: IntentScores;
}

export interface IntentHistoryItem {
  id: string;
  timestamp: string;
  query: string;
  result: IntentResult;
}

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  language: LanguageCode;
  detectedIntent?: IntentType;
  isEmergency?: boolean;
  emergencyGuidance?: string;
  followUps?: string[];
}

export interface AssistantResponse {
  reply: string;
  detectedIntent: IntentType;
  isEmergency: boolean;
  emergencyGuidance: string;
  followUps: string[];
}

export interface SchemeItem {
  name: string;
  category: string;
  authority: string;
  keyBenefit: string;
  whoMayQualify: string;
  documentsNeeded: string;
  howToApply: string;
  officialUrl: string;
}

export interface SourceLink {
  url: string;
  title: string;
}

export interface SchemesRequest {
  age: number;
  state: string;
  incomeCategory: string;
  categories: string[];
  customNeed: string;
  language: LanguageCode;
}

export interface SchemesResponse {
  overview: string;
  rawMarkdown: string;
  schemes: SchemeItem[];
  sources: SourceLink[];
  verificationNotice: string;
  language: LanguageCode;
  profileSummary: {
    age: number;
    state: string;
    incomeCategory: string;
    categories: string[];
  };
}

export interface SavedScheme extends SchemeItem {
  savedAt: string;
  state: string;
}

export interface GlossaryEntry {
  term: string;
  simpleMeaning: string;
}

export type SimplifyLevel = 'very_simple' | 'simple' | 'bullet_summary';

export interface SimplifierResponse {
  simplifiedSummary: string;
  plainExplanation: string;
  keyActionSteps: string[];
  difficultWordsExplained: GlossaryEntry[];
  importantDatesOrNumbers: string[];
  level: SimplifyLevel;
  language: LanguageCode;
}

export interface HealthTermEntry {
  term: string;
  meaning: string;
}

export interface HealthResponse {
  isEmergency: boolean;
  emergencyReason: string;
  simpleExplanation: string;
  keyPoints: string[];
  medicalTermsExplained: HealthTermEntry[];
  questionsForDoctor: string[];
  safetyReminder: string;
  mode: 'question' | 'term';
  language: LanguageCode;
}

export interface HandledRoutePayload {
  target: FeatureId;
  query: string;
  autoSubmit?: boolean;
}

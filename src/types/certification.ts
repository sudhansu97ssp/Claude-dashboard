export type PrepSuite = 'CLAUDE' | 'JFS';

export type TrackId = 'CCAR-F' | 'CCAR-P' | 'JFS-CORE' | 'JFS-ARCH';

export type TrackScope = TrackId | 'BOTH' | 'JFS_BOTH' | 'ALL';

export type NavSection =
  | 'overview'
  | 'syllabus'
  | 'mock-tests'
  | 'scenarios'
  | 'exercises'
  | 'flashcards'
  | 'guidelines'
  | 'blogs'
  | 'resources'
  | 'planner';

export interface Lesson {
  id: string;
  domainId: string;
  title: string;
  durationMinutes: number;
  moduleStep?: number;
  stageLabel?: string;
  prerequisites?: string[];
  summary: string;
  keyTakeaways: string[];
  deepDive: string[];
  pitfalls?: string[];
  codeExample?: {
    title: string;
    language: string;
    code: string;
  };
  additionalExamples?: {
    title: string;
    language: string;
    code: string;
  }[];
  interviewQuestions?: {
    question: string;
    expectedAnswer: string;
  }[];
  examTip: string;
  versionDivergence?: string;
}

export interface ExamDomain {
  id: string;
  trackId: TrackId;
  code: string;
  name: string;
  weight: number;
  description: string;
  keyTopics: string[];
  lessons: Lesson[];
}

export interface TrackMetadata {
  id: TrackId;
  shortName: string;
  fullName: string;
  subtitle: string;
  examCode: string;
  questionCount: number;
  durationMinutes: number;
  passingScore: number;
  maxScore: number;
  feeUsd: number;
  delivery: string;
  targetAudience: string;
  domains: ExamDomain[];
}

export interface QuestionOption {
  id: string;
  text: string;
  rationale: string;
}

export type MockPaperId = 'paper-1' | 'paper-2' | 'paper-3' | 'paper-4' | 'paper-5';

export interface ExamQuestion {
  id: string;
  trackId: TrackId;
  domainId: string;
  paperId: MockPaperId;
  scenarioGroup?: string;
  difficulty: 'Core' | 'Applied' | 'Architectural';
  type: 'single' | 'multi';
  scenarioContext?: string;
  prompt: string;
  options: QuestionOption[];
  correctOptionIds: string[];
  nudge: string;
  explanation: string;
  referenceDoc: string;
  versionDivergence?: string;
}

export interface MockAttempt {
  id: string;
  trackId: TrackId;
  mode:
    | 'diagnostic'
    | 'paper-1'
    | 'paper-2'
    | 'paper-3'
    | 'paper-4'
    | 'paper-5'
    | 'full-mock'
    | 'domain-drill'
    | 'missed-review'
    | 'bookmarked-review';
  modeLabel: string;
  domainFilter?: string;
  completedAt: string;
  totalQuestions: number;
  correctCount: number;
  scaledScore: number;
  passed: boolean;
  durationSeconds: number;
  domainBreakdown: Record<string, { correct: number; total: number }>;
}

export interface ScenarioCheckpoint {
  id: string;
  prompt: string;
  options: { id: string; label: string; isRecommended: boolean; feedback: string }[];
}

export interface ArchitectureScenario {
  id: string;
  trackId: TrackScope;
  domainTag: string;
  title: string;
  industry: string;
  constraints: string[];
  problemStatement: string;
  flowSteps: { step: string; actor: string; detail: string }[];
  recommendedPattern: string[];
  antiPatterns: string[];
  checkpoints: ScenarioCheckpoint[];
}

export interface Flashcard {
  id: string;
  trackId: TrackScope;
  domainCode: string;
  category: string;
  front: string;
  back: string;
  examHint: string;
}

export interface BlogArticle {
  id: string;
  title: string;
  subtitle: string;
  trackId: TrackScope;
  category: string;
  readTimeMinutes: number;
  publishedLabel: string;
  keyPoints: string[];
  sections: { heading: string; paragraphs: string[]; code?: string }[];
}

export interface ResourceItem {
  id: string;
  title: string;
  provider: string;
  category:
    | 'Official Docs'
    | 'Engineering Blogs'
    | 'YouTube Courses'
    | 'Question Sets & Repos'
    | 'SDK & Protocol'
    | 'Exam Logistics'
    | 'Practice & Study';
  trackId: TrackScope;
  url: string;
  description: string;
  isOfficial: boolean;
}

export interface ExerciseCheck {
  id: string;
  label: string;
  hint: string;
  requiredPatterns: string[];
  forbiddenPatterns?: string[];
}

export interface BuildExercise {
  id: string;
  trackId: TrackScope;
  domainCode: string;
  title: string;
  difficulty: 'Core' | 'Applied' | 'Architectural';
  estimatedMinutes: number;
  brief: string;
  constraints: string[];
  language: string;
  starterCode: string;
  checks: ExerciseCheck[];
  referenceSolution: string;
  architecturalNotes: string;
}

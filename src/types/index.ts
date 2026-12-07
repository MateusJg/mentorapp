export type SkillLevel = 'Básico' | 'Intermedio' | 'Avanzado';

export type SupportedLanguage =
  | 'HTML'
  | 'CSS'
  | 'JavaScript'
  | 'TypeScript'
  | 'Python'
  | 'SQL';

export interface TutorProfile {
  id: string;
  name: string;
  title: string;
  role: string;
  avatar: string;
  languages: string[];
  levels: SkillLevel[];
  methodology: string;
  bio: string;
  quote: string;
  voice: 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr';
  specialties: string[];
  color: {
    primary: string;
    badge: string;
    border: string;
    glow: string;
  };
}

export interface ProjectMilestone {
  id: number;
  title: string;
  description: string;
  tasks: string[];
  hint: string;
  solutionSample: string;
  completed?: boolean;
}

export interface ProjectFile {
  name: string;
  content: string;
  language?: string;
}

export interface Project {
  id: string;
  title: string;
  tagline: string;
  description: string;
  level: SkillLevel;
  language: string;
  tutorId: string;
  estimatedHours: number;
  tags: string[];
  milestones: ProjectMilestone[];
  files: ProjectFile[];
  realWorldImpact?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'tutor' | 'system' | 'assistant';
  content: string;
  timestamp: string;
  codeSnippet?: string;
  audioUrl?: string;
  isPlayingAudio?: boolean;
}

export interface CodeReviewResult {
  score: number;
  verdict: string;
  summary: string;
  strengths: string[];
  improvements: string[];
  securityAndEdgeCases: string[];
  nextLevelChallenge: string;
  isFallback?: boolean;
  fallbackReason?: string;
}

export interface ExecutionResult {
  success: boolean;
  stdout: string;
  stderr: string;
  executionTimeMs: number;
  isSimulated?: boolean;
  simulationNote?: string;
  engine?: string;
  pedagogicalNotice?: string;
  testsPassed?: number;
  totalTests?: number;
  isFallback?: boolean;
}

export interface CodeDiagnosticIssue {
  id: string;
  line?: number;
  targetLine?: number;
  targetLineAction?: string;
  type: 'error' | 'warning' | 'missing';
  title: string;
  explanation: string;
  howToFix: string;
  fixSuggestion?: string;
}

export interface CodeBlockExplanation {
  id: string;
  lineStart: number;
  lineEnd: number;
  snippet: string;
  title: string;
  purpose: string;
  detailedExplanation: string;
}

export interface LiveAnalysisResult {
  hasErrors: boolean;
  issues: CodeDiagnosticIssue[];
  missingElements: string[];
  blockExplanations: CodeBlockExplanation[];
  summary: string;
  isFallback?: boolean;
  fallbackReason?: string;
}


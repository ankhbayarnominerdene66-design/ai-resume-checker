export interface User {
  uid: string;
  email: string;
  name: string;
  photoURL?: string;
  createdAt: Date;
}

export interface Resume {
  id: string;
  userId: string;
  fileName: string;
  cloudinaryUrl: string;
  cloudinaryPublicId: string;
  extractedText: string;
  targetJob: string;
  uploadedAt: Date;
  analysisId?: string;
}

export interface Issue {
  type: 'grammar' | 'formatting' | 'content' | 'ats';
  severity: 'high' | 'medium' | 'low';
  message: string;
  location: string;
}

export interface MissingSkill {
  skill: string;
  importance: 'critical' | 'important' | 'nice-to-have';
  reason: string;
}

export interface Suggestion {
  category: 'content' | 'format' | 'keywords' | 'experience';
  priority: 'high' | 'medium' | 'low';
  suggestion: string;
}

export interface AnalysisScores {
  grammar: number;
  keywords: number;
  structure: number;
  formatting: number;
  experience: number;
}

export interface Analysis {
  id: string;
  resumeId: string;
  userId: string;
  atsScore: number;
  scores: AnalysisScores;
  issues: Issue[];
  missingSkills: MissingSkill[];
  suggestions: Suggestion[];
  strengths: string[];
  analyzedAt: Date;
}

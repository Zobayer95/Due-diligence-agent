// Document ingestion and indexing
export interface Document {
  id: string;
  name: string;
  content: string;
  hash: string;
  ingestedAt: Date;
}

export interface IndexedDocument {
  documentId: string;
  chunks: TextChunk[];
}

export interface TextChunk {
  id: string;
  documentId: string;
  content: string;
  pageNumber?: number;
  chunkIndex: number;
}

// Questionnaire parsing
export interface Question {
  id: string;
  sectionId?: string;
  sectionTitle?: string;
  questionText: string;
  questionNumber?: string;
}

export interface QuestionnaireParsed {
  questions: Question[];
  totalQuestions: number;
}

// Answer generation
export interface Citation {
  documentId: string;
  documentName: string;
  chunkId: string;
  excerpt: string;
  relevanceScore: number;
}

export interface Answer {
  questionId: string;
  answerText: string;
  citations: Citation[];
  confidenceScore: number; // 0-100
  generatedAt: Date;
}

// Project state management
export enum ProjectState {
  EMPTY = "EMPTY",
  ALL_DOCS = "ALL_DOCS",
  OUTDATED = "OUTDATED",
}

export interface Project {
  id: string;
  state: ProjectState;
  documents: Document[];
  questionnaire?: QuestionnaireParsed;
  answers: Record<string, Answer>; // questionId -> Answer
  indexedAt?: Date;
  lastAnswersGeneratedAt?: Date;
}

// System metadata
export interface SystemMetadata {
  projectId: string;
  state: ProjectState;
  documentCount: number;
  questionCount: number;
  answerCount: number;
  indexedAt?: Date;
  lastStateChange: Date;
  lastStateChangeReason: string;
}

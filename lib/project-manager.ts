import {
  Project,
  ProjectState,
  Document,
  QuestionnaireParsed,
  Answer,
  SystemMetadata,
} from './types';
import crypto from 'crypto';

class ProjectManager {
  private project: Project;
  private stateChangeHistory: Array<{
    previousState: ProjectState;
    newState: ProjectState;
    reason: string;
    timestamp: Date;
  }> = [];

  constructor() {
    this.project = this.initializeProject();
  }

  // Initialize a new project
  private initializeProject(): Project {
    const projectId = crypto.randomUUID();
    return {
      id: projectId,
      state: ProjectState.EMPTY,
      documents: [],
      answers: {},
    };
  }

  // Get current project
  getProject(): Project {
    return this.project;
  }

  // Add documents and transition state
  addDocuments(documents: Document[]): void {
    const previousState = this.project.state;

    // Add documents
    for (const doc of documents) {
      const existing = this.project.documents.find((d) => d.id === doc.id);
      if (!existing) {
        this.project.documents.push(doc);
      }
    }

    // Transition state based on documents
    if (this.project.documents.length > 0) {
      // If we already have answers, adding new docs means we're OUTDATED
      if (Object.keys(this.project.answers).length > 0) {
        this.transitionState(ProjectState.OUTDATED, 'New documents added after indexing');
      } else {
        // First documents - move to ALL_DOCS
        if (previousState === ProjectState.EMPTY) {
          this.transitionState(ProjectState.ALL_DOCS, 'Documents ingested');
        }
      }
    }
  }

  // Set questionnaire
  setQuestionnaire(questionnaire: QuestionnaireParsed): void {
    this.project.questionnaire = questionnaire;
  }

  // Add answer
  addAnswer(answer: Answer): void {
    this.project.answers[answer.questionId] = answer;
  }

  // Set answers (bulk)
  setAnswers(answers: Record<string, Answer>): void {
    this.project.answers = answers;
    if (Object.keys(answers).length > 0) {
      this.project.lastAnswersGeneratedAt = new Date();
    }
  }

  // Mark indexing as complete
  markIndexingComplete(): void {
    this.project.indexedAt = new Date();
  }

  // Check if answers are up-to-date
  areAnswersUpToDate(): boolean {
    return this.project.state === ProjectState.ALL_DOCS;
  }

  // Get project metadata
  getMetadata(): SystemMetadata {
    const lastStateChange = this.stateChangeHistory[this.stateChangeHistory.length - 1];

    return {
      projectId: this.project.id,
      state: this.project.state,
      documentCount: this.project.documents.length,
      questionCount: this.project.questionnaire?.totalQuestions || 0,
      answerCount: Object.keys(this.project.answers).length,
      indexedAt: this.project.indexedAt,
      lastStateChange: lastStateChange?.timestamp || new Date(),
      lastStateChangeReason: lastStateChange?.reason || 'Project initialized',
    };
  }

  // State transitions
  private transitionState(newState: ProjectState, reason: string): void {
    const previousState = this.project.state;

    // Record state change
    this.stateChangeHistory.push({
      previousState,
      newState,
      reason,
      timestamp: new Date(),
    });

    this.project.state = newState;

    console.log(
      `[ProjectManager] State transition: ${previousState} -> ${newState} (${reason})`
    );
  }

  // Get state change history
  getStateChangeHistory() {
    return [...this.stateChangeHistory];
  }

  // Reset project
  reset(): void {
    this.project = this.initializeProject();
    this.stateChangeHistory = [];
  }

  // Get project summary
  getSummary() {
    return {
      id: this.project.id,
      state: this.project.state,
      documentCount: this.project.documents.length,
      documents: this.project.documents.map((d) => ({ id: d.id, name: d.name })),
      questionCount: this.project.questionnaire?.totalQuestions || 0,
      answerCount: Object.keys(this.project.answers).length,
      indexed: !!this.project.indexedAt,
      indexedAt: this.project.indexedAt,
    };
  }
}

// Singleton instance
export const projectManager = new ProjectManager();

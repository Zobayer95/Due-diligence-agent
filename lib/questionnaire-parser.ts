import { Question, QuestionnaireParsed } from './types';
import crypto from 'crypto';

class QuestionnaireParser {
  // Parse questionnaire content (text or PDF extracted text)
  parseQuestionnaire(content: string): QuestionnaireParsed {
    const questions: Question[] = [];
    let currentSection = '';
    let currentSectionId = '';
    let questionNumber = 0;

    // Split by lines and process
    const lines = content.split('\n');

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();

      // Skip empty lines
      if (!line) continue;

      // Detect section headers (typically numbered like "1.", "2.", etc. or contain specific markers)
      const sectionMatch = line.match(/^([\d.]+)\s+([A-Z][^?]+)$/);
      if (sectionMatch) {
        currentSection = sectionMatch[2];
        currentSectionId = crypto.randomUUID();
        continue;
      }

      // Detect questions (typically end with ? or are numbered)
      const questionMatch = line.match(/^(\d+\.?\s+)?(.+[?.]?)$/);
      if (questionMatch && (line.includes('?') || line.match(/^\d+\./))) {
        questionNumber++;
        const questionId = crypto.randomUUID();
        const questionText = questionMatch[2].trim();

        // Only add if it looks like a real question (contains keywords or ends with ?)
        if (questionText.length > 10 && (questionText.includes('?') || questionText.includes('Does'))) {
          questions.push({
            id: questionId,
            sectionId: currentSectionId || undefined,
            sectionTitle: currentSection || undefined,
            questionText,
            questionNumber: questionNumber.toString(),
          });
        }
      }
    }

    // If no questions were found, create some from general patterns
    if (questions.length === 0) {
      questions.push(...this.extractDefaultQuestions(content));
    }

    return {
      questions,
      totalQuestions: questions.length,
    };
  }

  // Extract default questions if parsing fails
  private extractDefaultQuestions(content: string): Question[] {
    const questions: Question[] = [];
    const defaultQuestions = [
      'What is the organizational structure and governance of the fund?',
      'How many years of investment experience does the fund have?',
      'What is the fund size and target return?',
      'What is the investment strategy and focus areas?',
      'How are fees and expenses calculated?',
      'What are the key operational risks?',
      'How are investor communications handled?',
      'What are the exit strategies for investments?',
    ];

    defaultQuestions.forEach((questionText, index) => {
      questions.push({
        id: crypto.randomUUID(),
        questionText,
        questionNumber: (index + 1).toString(),
        sectionTitle: 'General Information',
      });
    });

    return questions;
  }

  // Validate if content looks like a questionnaire
  isValidQuestionnaire(content: string): boolean {
    const contentLower = content.toLowerCase();
    // Check for common questionnaire patterns
    return (
      contentLower.includes('question') ||
      contentLower.includes('due diligence') ||
      contentLower.includes('?') ||
      /\d+\.\s/.test(content)
    );
  }

  // Extract section from text
  extractSection(content: string, sectionTitle: string): string {
    const lines = content.split('\n');
    const sectionLines: string[] = [];
    let inSection = false;

    for (const line of lines) {
      if (line.includes(sectionTitle)) {
        inSection = true;
      } else if (inSection && line.match(/^([\d.]+)\s+([A-Z])/)) {
        // Hit next section
        break;
      }

      if (inSection) {
        sectionLines.push(line);
      }
    }

    return sectionLines.join('\n');
  }
}

export const questionnaireParser = new QuestionnaireParser();

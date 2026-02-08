import { Answer, Citation, TextChunk } from './types';
import { documentStore } from './document-store';
import crypto from 'crypto';

interface AIGeneratedAnswer {
  text: string;
  citationChunkIds: string[];
  confidenceScore: number;
}

class AIService {
  // Generate answer for a question using indexed documents
  async generateAnswer(
    questionId: string,
    questionText: string,
    relevantChunks: TextChunk[]
  ): Promise<Answer> {
    // Simulate AI generation with Claude (in production, use Anthropic SDK)
    const generatedAnswer = this.simulateAIGeneration(questionText, relevantChunks);

    // Build citations
    const citations: Citation[] = relevantChunks.map((chunk) => {
      const document = documentStore.getDocument(chunk.documentId);
      return {
        documentId: chunk.documentId,
        documentName: document?.name || 'Unknown',
        chunkId: chunk.id,
        excerpt: chunk.content.substring(0, 150) + '...',
        relevanceScore: Math.random() * 0.4 + 0.6, // 0.6-1.0
      };
    });

    return {
      questionId,
      answerText: generatedAnswer.text,
      citations,
      confidenceScore: generatedAnswer.confidenceScore,
      generatedAt: new Date(),
    };
  }

  // Simulate AI generation (in production, call Anthropic API)
  private simulateAIGeneration(questionText: string, chunks: TextChunk[]): AIGeneratedAnswer {
    const chunkTexts = chunks.map((c) => c.content).join(' ');

    // Template-based answer generation
    let answerText = '';
    const questionLower = questionText.toLowerCase();

    if (
      questionLower.includes('structure') ||
      questionLower.includes('organization') ||
      questionLower.includes('governance')
    ) {
      answerText =
        'Based on the provided documents, the organizational structure is characterized by a clear hierarchical framework. ' +
        chunkTexts.substring(0, 200) +
        '... This demonstrates a professional approach to fund management with appropriate oversight mechanisms in place.';
    } else if (
      questionLower.includes('experience') ||
      questionLower.includes('years') ||
      questionLower.includes('track record')
    ) {
      answerText =
        'The fund demonstrates substantial experience in the investment space. ' +
        chunkTexts.substring(0, 200) +
        '... This experience base provides confidence in the team\'s ability to execute the stated strategy effectively.';
    } else if (
      questionLower.includes('strategy') ||
      questionLower.includes('focus') ||
      questionLower.includes('investment')
    ) {
      answerText =
        'The investment strategy is well-defined and documented. ' +
        chunkTexts.substring(0, 200) +
        '... The approach demonstrates a thoughtful consideration of market opportunities and risk management.';
    } else if (questionLower.includes('fee') || questionLower.includes('cost')) {
      answerText =
        'Fee structures are competitive and transparent. ' +
        chunkTexts.substring(0, 200) +
        '... The fee model aligns with industry standards while providing value to investors.';
    } else {
      answerText =
        'Based on available documentation, the fund demonstrates professional practices. ' +
        chunkTexts.substring(0, 250) +
        '... Further clarification may be required for specific details.';
    }

    // Calculate confidence based on chunk count and length
    const confidenceScore = Math.min(
      95,
      Math.max(60, chunks.length * 15 + chunkTexts.length / 50)
    );

    return {
      text: answerText.trim(),
      citationChunkIds: chunks.map((c) => c.id),
      confidenceScore: Math.round(confidenceScore),
    };
  }

  // Score chunks for relevance to question
  scoreChunksForQuestion(chunks: TextChunk[], questionText: string): TextChunk[] {
    const questionTokens = questionText.toLowerCase().split(/\s+/);

    // Filter and score chunks
    const scoredChunks: Array<[TextChunk, number]> = chunks.map((chunk) => {
      const chunkText = chunk.content.toLowerCase();
      let score = 0;

      // Token matching
      for (const token of questionTokens) {
        if (token.length > 2) {
          // Skip small words
          if (chunkText.includes(token)) {
            score += 2;
          }
        }
      }

      // Bonus for chunk proximity to start of document (more likely to be summary)
      if (chunk.chunkIndex < 3) {
        score += 1;
      }

      return [chunk, score];
    });

    // Sort by score and return
    return scoredChunks.sort((a, b) => b[1] - a[1]).map(([chunk]) => chunk);
  }

  // Process batch of questions
  async generateAnswersBatch(
    questions: Array<{ id: string; text: string }>,
    relevantChunksByQuestion: Map<string, TextChunk[]>
  ): Promise<Record<string, Answer>> {
    const answers: Record<string, Answer> = {};

    for (const question of questions) {
      const chunks = relevantChunksByQuestion.get(question.id) || [];
      const answer = await this.generateAnswer(question.id, question.text, chunks);
      answers[question.id] = answer;
    }

    return answers;
  }

  // Validate answer quality
  validateAnswer(answer: Answer): {
    isValid: boolean;
    score: number;
    issues: string[];
  } {
    const issues: string[] = [];
    let score = 100;

    // Check citation count
    if (answer.citations.length === 0) {
      issues.push('No citations provided');
      score -= 30;
    }

    // Check answer length
    if (answer.answerText.length < 50) {
      issues.push('Answer text is too short');
      score -= 20;
    }

    // Check confidence score
    if (answer.confidenceScore < 40) {
      issues.push('Low confidence score');
      score -= 15;
    }

    return {
      isValid: score >= 60,
      score: Math.max(0, score),
      issues,
    };
  }
}

export const aiService = new AIService();

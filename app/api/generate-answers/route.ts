import { NextRequest, NextResponse } from 'next/server';
import { projectManager } from '@/lib/project-manager';
import { documentStore } from '@/lib/document-store';
import { aiService } from '@/lib/ai-service';

export async function POST(request: NextRequest) {
  try {
    const project = projectManager.getProject();

    // Validate project state
    if (!project.questionnaire || project.questionnaire.questions.length === 0) {
      return NextResponse.json(
        { error: 'No questionnaire loaded' },
        { status: 400 }
      );
    }

    if (project.documents.length === 0) {
      return NextResponse.json(
        { error: 'No documents indexed' },
        { status: 400 }
      );
    }

    // Generate answers for each question
    const answers: Record<string, any> = {};
    const answerDetails = [];

    for (const question of project.questionnaire.questions) {
      // Search for relevant chunks
      const relevantChunks = documentStore.searchChunks(question.questionText, 5);

      // Score chunks for this specific question
      const scoredChunks = aiService.scoreChunksForQuestion(
        relevantChunks,
        question.questionText
      );

      // Generate answer
      const answer = await aiService.generateAnswer(
        question.id,
        question.questionText,
        scoredChunks
      );

      // Validate answer
      const validation = aiService.validateAnswer(answer);

      answers[question.id] = answer;
      answerDetails.push({
        questionId: question.id,
        questionText: question.questionText,
        answerLength: answer.answerText.length,
        citationCount: answer.citations.length,
        confidenceScore: answer.confidenceScore,
        validation,
      });
    }

    // Update project with answers
    projectManager.setAnswers(answers);

    const metadata = projectManager.getMetadata();

    return NextResponse.json({
      success: true,
      answerCount: Object.keys(answers).length,
      answers,
      answerDetails,
      metadata,
      state: project.state,
    });
  } catch (error) {
    console.error('Answer generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate answers' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const project = projectManager.getProject();
    const answers = project.answers;

    return NextResponse.json({
      success: true,
      answerCount: Object.keys(answers).length,
      answers,
      metadata: projectManager.getMetadata(),
    });
  } catch (error) {
    console.error('Error fetching answers:', error);
    return NextResponse.json(
      { error: 'Failed to fetch answers' },
      { status: 500 }
    );
  }
}

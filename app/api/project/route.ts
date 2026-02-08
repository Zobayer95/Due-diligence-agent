import { NextRequest, NextResponse } from 'next/server';
import { projectManager } from '@/lib/project-manager';
import { documentStore } from '@/lib/document-store';

export async function GET() {
  try {
    const project = projectManager.getProject();
    const metadata = projectManager.getMetadata();

    return NextResponse.json({
      project: {
        id: project.id,
        state: project.state,
        documents: project.documents.map((d) => ({
          id: d.id,
          name: d.name,
          hash: d.hash,
          ingestedAt: d.ingestedAt,
        })),
        questionnaire: project.questionnaire
          ? {
              totalQuestions: project.questionnaire.totalQuestions,
              questions: project.questionnaire.questions.map((q) => ({
                id: q.id,
                number: q.questionNumber,
                section: q.sectionTitle,
                text: q.questionText,
              })),
            }
          : null,
        answerCount: Object.keys(project.answers).length,
        indexedAt: project.indexedAt,
        lastAnswersGeneratedAt: project.lastAnswersGeneratedAt,
      },
      metadata,
      storeStats: documentStore.getStats(),
      stateHistory: projectManager.getStateChangeHistory(),
    });
  } catch (error) {
    console.error('Error fetching project:', error);
    return NextResponse.json(
      { error: 'Failed to fetch project' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action } = body;

    if (action === 'reset') {
      projectManager.reset();
      documentStore.clear();
      return NextResponse.json({ success: true, message: 'Project reset' });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Error processing project action:', error);
    return NextResponse.json(
      { error: 'Failed to process action' },
      { status: 500 }
    );
  }
}

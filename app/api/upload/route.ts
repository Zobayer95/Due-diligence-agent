import { NextRequest, NextResponse } from 'next/server';
import { documentStore } from '@/lib/document-store';
import { projectManager } from '@/lib/project-manager';
import { questionnaireParser } from '@/lib/questionnaire-parser';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const files = formData.getAll('files') as File[];

    if (!files || files.length === 0) {
      return NextResponse.json({ error: 'No files provided' }, { status: 400 });
    }

    const uploadedDocuments = [];
    let questionnaireContent = '';

    for (const file of files) {
      if (file.type !== 'application/pdf' && !file.name.endsWith('.txt')) {
        continue;
      }

      try {
        const buffer = await file.arrayBuffer();
        const text = Buffer.from(buffer).toString('utf-8');

        // Check if this is the questionnaire
        const isQuestionnaire =
          file.name.toLowerCase().includes('questionnaire') ||
          questionnaireParser.isValidQuestionnaire(text);

        if (isQuestionnaire) {
          questionnaireContent = text;
        }

        // Add document to store
        const document = documentStore.addDocument(file.name, text);
        uploadedDocuments.push({
          id: document.id,
          name: document.name,
          size: text.length,
          hash: document.hash,
        });
      } catch (error) {
        console.error(`Error processing file ${file.name}:`, error);
      }
    }

    // Update project with documents
    if (uploadedDocuments.length > 0) {
      const documents = uploadedDocuments.map((doc) => documentStore.getDocument(doc.id)!);
      projectManager.addDocuments(documents);
    }

    // Parse questionnaire if found
    if (questionnaireContent) {
      const parsed = questionnaireParser.parseQuestionnaire(questionnaireContent);
      projectManager.setQuestionnaire(parsed);
    } else if (uploadedDocuments.length > 0) {
      // Use first document as questionnaire if not explicitly marked
      const firstDoc = documentStore.getDocument(uploadedDocuments[0].id);
      if (firstDoc && questionnaireParser.isValidQuestionnaire(firstDoc.content)) {
        const parsed = questionnaireParser.parseQuestionnaire(firstDoc.content);
        projectManager.setQuestionnaire(parsed);
      }
    }

    // Mark indexing complete
    projectManager.markIndexingComplete();

    return NextResponse.json({
      success: true,
      uploadedCount: uploadedDocuments.length,
      documents: uploadedDocuments,
      questionnaire: {
        parsed: !!projectManager.getProject().questionnaire,
        questionCount: projectManager.getProject().questionnaire?.totalQuestions || 0,
      },
      project: projectManager.getSummary(),
    });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: 'Failed to process upload' },
      { status: 500 }
    );
  }
}

'use client';

import { Question } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface QuestionnaireDisplayProps {
  questions: Question[];
  selectedQuestionId?: string;
  onSelectQuestion?: (questionId: string) => void;
}

export function QuestionnaireDisplay({
  questions,
  selectedQuestionId,
  onSelectQuestion,
}: QuestionnaireDisplayProps) {
  if (questions.length === 0) {
    return (
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle>Questionnaire</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-gray-500 py-8">
            No questions loaded. Upload a questionnaire PDF to get started.
          </p>
        </CardContent>
      </Card>
    );
  }

  // Group questions by section
  const sections = new Map<string, Question[]>();
  const unsectionedQuestions: Question[] = [];

  for (const question of questions) {
    if (question.sectionId) {
      if (!sections.has(question.sectionId)) {
        sections.set(question.sectionId, []);
      }
      sections.get(question.sectionId)!.push(question);
    } else {
      unsectionedQuestions.push(question);
    }
  }

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="pb-4">
        <CardTitle>Questionnaire ({questions.length} questions)</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Unsectioned questions */}
          {unsectionedQuestions.length > 0 && (
            <div className="space-y-3">
              {unsectionedQuestions.map((question) => (
                <QuestionItem
                  key={question.id}
                  question={question}
                  isSelected={selectedQuestionId === question.id}
                  onSelect={() => onSelectQuestion?.(question.id)}
                />
              ))}
            </div>
          )}

          {/* Sectioned questions */}
          {Array.from(sections.entries()).map(([sectionId, sectionQuestions]) => (
            <div key={sectionId} className="space-y-3">
              {sectionQuestions[0].sectionTitle && (
                <h3 className="font-semibold text-gray-900 text-sm">{sectionQuestions[0].sectionTitle}</h3>
              )}
              <div className="space-y-2 pl-0">
                {sectionQuestions.map((question) => (
                  <QuestionItem
                    key={question.id}
                    question={question}
                    isSelected={selectedQuestionId === question.id}
                    onSelect={() => onSelectQuestion?.(question.id)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function QuestionItem({
  question,
  isSelected,
  onSelect,
}: {
  question: Question;
  isSelected: boolean;
  onSelect: () => void;
}) {
  return (
    <div
      onClick={onSelect}
      className={`p-3 rounded-lg border cursor-pointer transition-colors ${
        isSelected
          ? 'border-blue-500 bg-blue-50'
          : 'border-gray-200 bg-white hover:bg-gray-50'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1">
          {question.questionNumber && (
            <Badge variant="outline" className="mb-2 text-xs">
              Q{question.questionNumber}
            </Badge>
          )}
          <p className="text-sm text-gray-900 leading-snug">{question.questionText}</p>
        </div>
      </div>
    </div>
  );
}

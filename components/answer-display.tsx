'use client';

import { Answer } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, CheckCircle2, Quote } from 'lucide-react';

interface AnswerDisplayProps {
  answer?: Answer;
  questionText?: string;
  loading?: boolean;
}

export function AnswerDisplay({ answer, questionText, loading }: AnswerDisplayProps) {
  if (loading) {
    return (
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle>Generated Answer</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="h-20 bg-gray-100 rounded-lg animate-pulse" />
            <div className="h-12 bg-gray-100 rounded-lg animate-pulse" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!answer) {
    return (
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle>Generated Answer</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-gray-500 py-8">
            Select a question and click "Generate Answers" to see AI-powered responses.
          </p>
        </CardContent>
      </Card>
    );
  }

  const getConfidenceBadge = (score: number) => {
    if (score >= 80) return { label: 'High', color: 'bg-green-100 text-green-800' };
    if (score >= 60) return { label: 'Medium', color: 'bg-yellow-100 text-yellow-800' };
    return { label: 'Low', color: 'bg-red-100 text-red-800' };
  };

  const confidence = getConfidenceBadge(answer.confidenceScore);

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <CardTitle>Generated Answer</CardTitle>
          <Badge className={confidence.color}>
            {confidence.label} Confidence ({answer.confidenceScore}%)
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Question */}
        {questionText && (
          <div className="rounded-lg bg-gray-50 p-4 border border-gray-200">
            <p className="text-sm font-medium text-gray-700 mb-2">Question</p>
            <p className="text-gray-900 font-medium">{questionText}</p>
          </div>
        )}

        {/* Answer */}
        <div className="space-y-2">
          <p className="text-sm font-medium text-gray-700">Answer</p>
          <div className="rounded-lg border border-gray-200 p-4 bg-white">
            <p className="text-gray-800 leading-relaxed text-sm">{answer.answerText}</p>
          </div>
        </div>

        {/* Citations */}
        {answer.citations.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-700">
                Citations ({answer.citations.length})
              </p>
              <Badge variant="outline" className="text-xs">
                {answer.citations.length} source{answer.citations.length !== 1 ? 's' : ''}
              </Badge>
            </div>
            <div className="space-y-2">
              {answer.citations.map((citation, index) => (
                <div
                  key={index}
                  className="rounded-lg border border-gray-200 p-3 bg-gray-50 hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <Quote className="h-4 w-4 text-gray-400 flex-shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <p className="text-xs font-semibold text-gray-900 truncate">
                          {citation.documentName}
                        </p>
                        <Badge
                          variant="outline"
                          className="text-xs flex-shrink-0"
                        >
                          {Math.round(citation.relevanceScore * 100)}%
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-600 leading-relaxed line-clamp-2">
                        {citation.excerpt}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Generation Info */}
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
          <p className="text-xs text-gray-600">
            Generated on{' '}
            <span className="font-medium">
              {new Date(answer.generatedAt).toLocaleString()}
            </span>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

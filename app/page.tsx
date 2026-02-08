'use client';

import { useState, useEffect } from 'react';
import { DocumentUpload } from '@/components/document-upload';
import { QuestionnaireDisplay } from '@/components/questionnaire-display';
import { AnswerDisplay } from '@/components/answer-display';
import { ProjectStatus } from '@/components/project-status';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Zap, FileText, Brain } from 'lucide-react';
import { ProjectState, SystemMetadata, Question } from '@/lib/types';

interface ProjectData {
  project: {
    state: ProjectState;
    documents: Array<{ id: string; name: string }>;
    questionnaire: {
      totalQuestions: number;
      questions: Question[];
    } | null;
    answerCount: number;
  };
  metadata: SystemMetadata;
  stateHistory: any[];
}

export default function Home() {
  const [projectData, setProjectData] = useState<ProjectData | null>(null);
  const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [generatingAnswers, setGeneratingAnswers] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  // Load project data on mount
  useEffect(() => {
    loadProjectData();
  }, []);

  const loadProjectData = async () => {
    try {
      const response = await fetch('/api/project');
      if (response.ok) {
        const data = await response.json();
        setProjectData(data);
        if (data.project.questionnaire?.questions[0]) {
          setSelectedQuestionId(data.project.questionnaire.questions[0].id);
        }
      }
    } catch (error) {
      console.error('Failed to load project data:', error);
    }
  };

  const handleUploadComplete = (uploadData: any) => {
    loadProjectData();
    setAnswers(null);
  };

  const handleGenerateAnswers = async () => {
    if (!projectData?.project.questionnaire) {
      alert('Please upload a questionnaire first');
      return;
    }

    setGeneratingAnswers(true);
    try {
      const response = await fetch('/api/generate-answers', { method: 'POST' });
      if (response.ok) {
        const data = await response.json();
        setAnswers(data.answers);
        loadProjectData(); // Reload to update metadata
        setActiveTab('answers');
      } else {
        alert('Failed to generate answers');
      }
    } catch (error) {
      console.error('Error generating answers:', error);
      alert('Failed to generate answers');
    } finally {
      setGeneratingAnswers(false);
    }
  };

  const handleReset = async () => {
    if (!confirm('Reset entire project? This cannot be undone.')) return;

    try {
      await fetch('/api/project', { method: 'POST', body: JSON.stringify({ action: 'reset' }) });
      setProjectData(null);
      setAnswers(null);
      setSelectedQuestionId(null);
      loadProjectData();
    } catch (error) {
      console.error('Error resetting project:', error);
    }
  };

  const currentQuestion = projectData?.project.questionnaire?.questions.find(
    (q) => q.id === selectedQuestionId
  );
  const currentAnswer = answers?.[selectedQuestionId];
  const isProjectReady = projectData?.project.state === ProjectState.ALL_DOCS;
  const hasAnswers = projectData && Object.keys(answers || {}).length > 0;

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white shadow-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-100">
                  <Brain className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Due Diligence Agent</h1>
                  <p className="text-sm text-gray-600">AI-powered questionnaire answering with document indexing</p>
                </div>
              </div>
              <div className="text-sm text-gray-500">
                {projectData && (
                  <div className="text-right">
                    <p className="font-medium text-gray-900">
                      {projectData.project.documents.length} Documents
                    </p>
                    <p>{projectData.project.questionnaire?.totalQuestions || 0} Questions</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 bg-gray-100">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              <span className="hidden sm:inline">Overview</span>
            </TabsTrigger>
            <TabsTrigger value="questions" className="flex items-center gap-2">
              <Zap className="h-4 w-4" />
              <span className="hidden sm:inline">Questions</span>
            </TabsTrigger>
            <TabsTrigger value="answers" className="flex items-center gap-2">
              <Brain className="h-4 w-4" />
              <span className="hidden sm:inline">Answers</span>
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-6">
              <DocumentUpload onUploadComplete={handleUploadComplete} />
              <ProjectStatus
                metadata={projectData?.metadata || null}
                stateHistory={projectData?.stateHistory || []}
                onReset={handleReset}
              />
            </div>
          </TabsContent>

          {/* Questions Tab */}
          <TabsContent value="questions" className="space-y-6">
            {projectData?.project.questionnaire ? (
              <div className="grid lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1">
                  <QuestionnaireDisplay
                    questions={projectData.project.questionnaire.questions}
                    selectedQuestionId={selectedQuestionId || undefined}
                    onSelectQuestion={setSelectedQuestionId}
                  />
                </div>
                <div className="lg:col-span-2">
                  <AnswerDisplay
                    answer={currentAnswer}
                    questionText={currentQuestion?.questionText}
                    loading={false}
                  />
                  <Button
                    onClick={handleGenerateAnswers}
                    disabled={!isProjectReady || generatingAnswers}
                    className="mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white"
                    size="lg"
                  >
                    {generatingAnswers ? 'Generating Answers...' : 'Generate All Answers'}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="rounded-lg border border-gray-200 p-8 text-center">
                <p className="text-gray-600">Upload a questionnaire to view questions</p>
              </div>
            )}
          </TabsContent>

          {/* Answers Tab */}
          <TabsContent value="answers" className="space-y-6">
            {hasAnswers ? (
              <div className="grid lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1">
                  <QuestionnaireDisplay
                    questions={projectData?.project.questionnaire?.questions || []}
                    selectedQuestionId={selectedQuestionId || undefined}
                    onSelectQuestion={setSelectedQuestionId}
                  />
                </div>
                <div className="lg:col-span-2">
                  <AnswerDisplay
                    answer={currentAnswer}
                    questionText={currentQuestion?.questionText}
                  />
                </div>
              </div>
            ) : (
              <div className="rounded-lg border border-gray-200 p-8 text-center">
                <p className="text-gray-600 mb-4">No answers generated yet</p>
                <Button
                  onClick={() => {
                    setActiveTab('questions');
                    handleGenerateAnswers();
                  }}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  Generate Answers
                </Button>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-gray-50 mt-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 text-center text-sm text-gray-600">
          <p>Due Diligence Questionnaire Agent Demo • Document indexing and AI-powered Q&A</p>
        </div>
      </footer>
    </div>
  );
}

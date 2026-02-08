'use client';

import React from "react"

import { ProjectState, SystemMetadata } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, CheckCircle2, Clock, FileStack, HelpCircle, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ProjectStatusProps {
  metadata: SystemMetadata | null;
  stateHistory: Array<{ previousState: ProjectState; newState: ProjectState; reason: string; timestamp: Date }>;
  onReset?: () => void;
}

export function ProjectStatus({ metadata, stateHistory, onReset }: ProjectStatusProps) {
  if (!metadata) {
    return (
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle>Project Status</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-gray-500 py-8">
            No project data available
          </p>
        </CardContent>
      </Card>
    );
  }

  const getStateIcon = (state: ProjectState) => {
    switch (state) {
      case ProjectState.EMPTY:
        return <HelpCircle className="h-5 w-5 text-gray-500" />;
      case ProjectState.ALL_DOCS:
        return <CheckCircle2 className="h-5 w-5 text-green-600" />;
      case ProjectState.OUTDATED:
        return <AlertTriangle className="h-5 w-5 text-yellow-600" />;
    }
  };

  const getStateLabel = (state: ProjectState) => {
    switch (state) {
      case ProjectState.EMPTY:
        return 'Empty - No documents';
      case ProjectState.ALL_DOCS:
        return 'Ready - All documents indexed';
      case ProjectState.OUTDATED:
        return 'Outdated - New documents added';
    }
  };

  const getStateBadgeColor = (state: ProjectState) => {
    switch (state) {
      case ProjectState.EMPTY:
        return 'bg-gray-100 text-gray-800';
      case ProjectState.ALL_DOCS:
        return 'bg-green-100 text-green-800';
      case ProjectState.OUTDATED:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle>Project Status</CardTitle>
          <Button variant="outline" size="sm" onClick={onReset}>
            Reset
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Current State */}
        <div className="space-y-3">
          <p className="text-sm font-medium text-gray-700">Current State</p>
          <div className={`rounded-lg p-4 ${getStateBadgeColor(metadata.state)}`}>
            <div className="flex items-center gap-3">
              {getStateIcon(metadata.state)}
              <div>
                <p className="font-semibold">{getStateLabel(metadata.state)}</p>
                <p className="text-xs opacity-75">
                  {metadata.lastStateChangeReason}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-3 gap-3">
          <StatBox
            icon={<FileStack className="h-4 w-4" />}
            label="Documents"
            value={metadata.documentCount}
          />
          <StatBox
            icon={<HelpCircle className="h-4 w-4" />}
            label="Questions"
            value={metadata.questionCount}
          />
          <StatBox
            icon={<CheckCircle2 className="h-4 w-4" />}
            label="Answers"
            value={metadata.answerCount}
          />
        </div>

        {/* Timestamps */}
        <div className="space-y-2 text-xs text-gray-600">
          {metadata.indexedAt && (
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Clock className="h-3 w-3" />
                Indexed
              </span>
              <span className="font-medium">{new Date(metadata.indexedAt).toLocaleString()}</span>
            </div>
          )}
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Zap className="h-3 w-3" />
              Last Change
            </span>
            <span className="font-medium">
              {new Date(metadata.lastStateChange).toLocaleString()}
            </span>
          </div>
        </div>

        {/* State History */}
        {stateHistory.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-700">State History</p>
            <div className="space-y-1 max-h-40 overflow-y-auto text-xs">
              {stateHistory
                .slice()
                .reverse()
                .map((entry, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between rounded p-2 bg-gray-50"
                  >
                    <span className="text-gray-700">
                      <span className="font-medium">{entry.previousState}</span>
                      {' → '}
                      <span className="font-medium">{entry.newState}</span>
                    </span>
                    <span className="text-gray-500">
                      {new Date(entry.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function StatBox({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="rounded-lg border border-gray-200 p-3 text-center bg-white">
      <div className="flex justify-center mb-2 text-gray-600">{icon}</div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-xs text-gray-600 mt-1">{label}</p>
    </div>
  );
}

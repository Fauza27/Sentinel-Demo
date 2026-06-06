import * as React from 'react';
import { Bot } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card } from '@/components/ui/card';
import { ReasoningSteps } from './ReasoningSteps';
import { AgentDiscussions } from './AgentDiscussions';
import { ConfidenceIndicator } from './ConfidenceIndicator';
import { TypingIndicator } from './TypingIndicator';
import type { AssistantMessageProps } from '@/types/chatbot';

export function renderMarkdown(content: string): React.ReactNode {
  if (!content) return null;

  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  let inCodeBlock = false;
  let codeBlockContent: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? '';

    if (line.startsWith('```')) {
      if (!inCodeBlock) {
        inCodeBlock = true;
        codeBlockContent = [];
      } else {
        inCodeBlock = false;
        elements.push(
          <pre
            key={`code-${i}`}
            className="bg-muted rounded-md p-3 overflow-x-auto my-2"
            data-testid="markdown-code-block"
          >
            <code className="text-sm">{codeBlockContent.join('\n')}</code>
          </pre>
        );
      }
      continue;
    }

    if (inCodeBlock) {
      codeBlockContent.push(line);
      continue;
    }

    if (line.trim() === '') {
      elements.push(<br key={`br-${i}`} />);
      continue;
    }

    if (/^[\s]*[-*]\s/.test(line)) {
      const listContent = line.replace(/^[\s]*[-*]\s/, '');
      elements.push(
        <li key={`li-${i}`} className="ml-4" data-testid="markdown-list-item">
          {renderInlineMarkdown(listContent)}
        </li>
      );
      continue;
    }

    if (/^[\s]*\d+\.\s/.test(line)) {
      const listContent = line.replace(/^[\s]*\d+\.\s/, '');
      elements.push(
        <li key={`oli-${i}`} className="ml-4 list-decimal" data-testid="markdown-list-item">
          {renderInlineMarkdown(listContent)}
        </li>
      );
      continue;
    }

    elements.push(
      <p key={`p-${i}`} className="mb-1">
        {renderInlineMarkdown(line)}
      </p>
    );
  }

  return <div className="prose prose-sm prose-invert max-w-none">{elements}</div>;
}

function renderInlineMarkdown(text: string): React.ReactNode {
  const parts: React.ReactNode[] = [];
  let remaining = text;
  let keyIndex = 0;

  while (remaining.length > 0) {
    const boldMatch = remaining.match(/\*\*(.+?)\*\*/);
    const codeMatch = remaining.match(/`([^`]+)`/);

    let earliestMatch: { type: 'bold' | 'code'; match: RegExpMatchArray } | null = null;

    if (boldMatch && (!codeMatch || (boldMatch.index ?? 0) < (codeMatch.index ?? 0))) {
      earliestMatch = { type: 'bold', match: boldMatch };
    } else if (codeMatch) {
      earliestMatch = { type: 'code', match: codeMatch };
    }

    if (!earliestMatch) {
      parts.push(remaining);
      break;
    }

    const matchIndex = earliestMatch.match.index ?? 0;

    if (matchIndex > 0) {
      parts.push(remaining.slice(0, matchIndex));
    }

    if (earliestMatch.type === 'bold') {
      parts.push(
        <strong key={`bold-${keyIndex++}`} data-testid="markdown-bold">
          {earliestMatch.match[1]}
        </strong>
      );
      remaining = remaining.slice(matchIndex + earliestMatch.match[0].length);
    } else {
      parts.push(
        <code
          key={`code-${keyIndex++}`}
          className="bg-muted px-1 py-0.5 rounded text-sm"
          data-testid="markdown-inline-code"
        >
          {earliestMatch.match[1]}
        </code>
      );
      remaining = remaining.slice(matchIndex + earliestMatch.match[0].length);
    }
  }

  return parts.length === 1 ? parts[0] : <>{parts}</>;
}

function formatTimestamp(timestamp: string): string {
  try {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

export function AssistantMessage({
  content,
  timestamp,
  metadata,
  isStreaming = false
}: AssistantMessageProps) {
  const [reasoningExpanded, setReasoningExpanded] = React.useState(false);
  const [discussionsExpanded, setDiscussionsExpanded] = React.useState(false);

  return (
    <div
      className="flex gap-3 justify-start"
      data-testid="assistant-message"
    >
      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
        <Bot className="h-4 w-4 text-primary" />
      </div>

      <div className="flex-1 max-w-[80%]">
        <Card className={cn(
          'p-4 bg-card border-border',
          'rounded-tl-none'
        )}>
          {metadata?.reasoning_steps && metadata.reasoning_steps.length > 0 && (
            <div className="mb-3">
              <ReasoningSteps
                steps={metadata.reasoning_steps}
                isExpanded={reasoningExpanded}
                onToggle={() => setReasoningExpanded(!reasoningExpanded)}
                isStreamingComplete={!isStreaming}
              />
            </div>
          )}

          {metadata?.agent_discussions && metadata.agent_discussions.length > 0 && (
            <div className="mb-3">
              <AgentDiscussions
                discussions={metadata.agent_discussions}
                isExpanded={discussionsExpanded}
                onToggle={() => setDiscussionsExpanded(!discussionsExpanded)}
              />
            </div>
          )}

          <div className="text-sm text-foreground" data-testid="message-content">
            {isStreaming && !content ? (
              <TypingIndicator />
            ) : (
              renderMarkdown(content)
            )}
            {isStreaming && content && (
              <span className="inline-block w-2 h-4 bg-primary animate-pulse ml-1" />
            )}
          </div>

          {metadata?.confidence_score !== undefined && !isStreaming && (
            <div className="mt-3 pt-3 border-t border-border">
              <ConfidenceIndicator score={metadata.confidence_score <= 1 ? metadata.confidence_score * 100 : metadata.confidence_score} />
            </div>
          )}

          {metadata?.selected_tools && metadata.selected_tools.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {metadata.selected_tools.map((tool, index) => (
                <span
                  key={index}
                  className="text-xs px-2 py-0.5 bg-muted rounded-full text-muted-foreground"
                >
                  {tool}
                </span>
              ))}
            </div>
          )}
        </Card>

        {timestamp && !isStreaming && (
          <span className="text-xs text-muted-foreground mt-1 block">
            {formatTimestamp(timestamp)}
          </span>
        )}
      </div>
    </div>
  );
}

export default AssistantMessage;

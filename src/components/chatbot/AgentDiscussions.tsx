import * as React from 'react';
import {
  ChevronDown,
  ChevronRight,
  Users,
  ArrowRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import type { AgentDiscussionsProps, AgentDiscussion } from '@/types/chatbot';

function AgentDiscussionItem({ discussion }: { discussion: AgentDiscussion }) {
  return (
    <div
      className="border border-border rounded-md overflow-hidden"
      data-testid={`agent-discussion-${discussion.id}`}
    >
      <div className="flex items-center gap-2 px-3 py-2 bg-muted/30">
        <span
          className="text-sm font-medium text-primary"
          data-testid="from-agent"
        >
          {discussion.from_agent}
        </span>
        <ArrowRight className="h-3 w-3 text-muted-foreground" />
        <span
          className="text-sm font-medium text-primary"
          data-testid="to-agent"
        >
          {discussion.to_agent}
        </span>
        {discussion.confidence !== undefined && (
          <span
            className={cn(
              'ml-auto text-xs',
              discussion.confidence >= 80 ? 'text-green-500' :
                discussion.confidence >= 50 ? 'text-yellow-500' : 'text-red-500'
            )}
          >
            {Math.round(discussion.confidence)}%
          </span>
        )}
      </div>

      <div className="px-3 py-2 space-y-2">
        <div>
          <span className="text-xs text-muted-foreground">Request:</span>
          <p
            className="text-sm mt-0.5"
            data-testid="discussion-message"
          >
            {discussion.message}
          </p>
        </div>

        {discussion.response && (
          <div>
            <span className="text-xs text-muted-foreground">Response:</span>
            <p
              className="text-sm mt-0.5"
              data-testid="discussion-response"
            >
              {discussion.response}
            </p>
          </div>
        )}

        {discussion.timestamp && (
          <span className="text-xs text-muted-foreground">
            {new Date(discussion.timestamp).toLocaleTimeString()}
          </span>
        )}
      </div>
    </div>
  );
}

export function AgentDiscussions({ discussions, isExpanded, onToggle }: AgentDiscussionsProps) {
  if (!discussions || discussions.length === 0) {
    return null;
  }

  return (
    <div
      className="border border-border rounded-lg overflow-hidden"
      data-testid="agent-discussions"
    >
      <button
        type="button"
        onClick={onToggle}
        className={cn(
          'w-full flex items-center gap-2 px-3 py-2',
          'bg-muted/50 hover:bg-muted/70 transition-colors',
          'text-sm font-medium text-foreground'
        )}
        aria-expanded={isExpanded}
        aria-controls="agent-discussions-content"
        data-testid="agent-discussions-toggle"
      >
        {isExpanded ? (
          <ChevronDown className="h-4 w-4" />
        ) : (
          <ChevronRight className="h-4 w-4" />
        )}
        <Users className="h-4 w-4 text-primary" />
        <span>Agent Discussions</span>
        <Badge
          variant="secondary"
          className="ml-auto"
          data-testid="discussions-count-badge"
        >
          {discussions.length}
        </Badge>
      </button>

      {isExpanded && (
        <div
          id="agent-discussions-content"
          className="p-3 space-y-2"
          data-testid="agent-discussions-content"
        >
          {discussions.map((discussion) => (
            <AgentDiscussionItem key={discussion.id} discussion={discussion} />
          ))}
        </div>
      )}
    </div>
  );
}

export default AgentDiscussions;

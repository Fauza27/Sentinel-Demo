import type React from 'react';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
  metadata?: MessageMetadata;
}

export interface MessageMetadata {
  reasoning_steps?: ReasoningStep[];
  agent_discussions?: AgentDiscussion[];
  confidence_score?: number;
  selected_tools?: string[];
}

export type ReasoningStepStatus = 'pending' | 'in_progress' | 'completed' | 'failed';

export interface ReasoningStep {
  step_number: number;
  action: string;
  status: ReasoningStepStatus;
  details?: string;
  timestamp?: string;
  confidence?: number;
}

export interface AgentDiscussion {
  id: number;
  from_agent: string;
  to_agent: string;
  message: string;
  response?: string;
  confidence?: number;
  timestamp?: string;
}

export interface Thread {
  thread_id: string;
  title: string;
  updated_at: string;
  is_active: boolean;
}

export interface QuickAction {
  id: string;
  label: string;
  icon: React.ComponentType;
  query: string;
  autoSend?: boolean;
}

export interface SendMessageRequest {
  thread_id?: string;
  message: string;
}

export interface CreateThreadRequest {
  title?: string;
}

export interface CreateThreadResponse {
  thread_id: string;
  title: string;
  created_at: string;
}

export interface GetThreadsResponse {
  threads: Thread[];
}

export interface GetMessagesResponse {
  messages: Message[];
}

export interface ApiErrorResponse {
  error: string;
  code?: string;
  details?: string;
}

export type StreamingEventType =
  | 'start'
  | 'reasoning_step'
  | 'agent_discussion'
  | 'confidence_update'
  | 'sub_task_progress'
  | 'selected_tools'
  | 'content'
  | 'end'
  | 'error';

export interface StreamingEventBase {
  type: StreamingEventType;
}

export interface StreamingStartEvent extends StreamingEventBase {
  type: 'start';
  data: {
    message_id: string;
  };
}

export interface StreamingReasoningStepEvent extends StreamingEventBase {
  type: 'reasoning_step';
  data: ReasoningStep;
}

export interface StreamingAgentDiscussionEvent extends StreamingEventBase {
  type: 'agent_discussion';
  data: AgentDiscussion;
}

export interface StreamingConfidenceUpdateEvent extends StreamingEventBase {
  type: 'confidence_update';
  data: {
    confidence_score: number;
  };
}

export interface StreamingSubTaskProgressEvent extends StreamingEventBase {
  type: 'sub_task_progress';
  data: {
    task_id: string;
    progress: number;
    status: string;
  };
}

export interface StreamingSelectedToolsEvent extends StreamingEventBase {
  type: 'selected_tools';
  data: {
    tools: string[];
  };
}

export interface StreamingContentEvent extends StreamingEventBase {
  type: 'content';
  data: {
    content: string;
  };
}

export interface StreamingEndEvent extends StreamingEventBase {
  type: 'end';
  data: {
    message_id: string;
    total_tokens?: number;
  };
}

export interface StreamingErrorEvent extends StreamingEventBase {
  type: 'error';
  data: {
    error: string;
    code?: string;
  };
}

export type StreamingEvent =
  | StreamingStartEvent
  | StreamingReasoningStepEvent
  | StreamingAgentDiscussionEvent
  | StreamingConfidenceUpdateEvent
  | StreamingSubTaskProgressEvent
  | StreamingSelectedToolsEvent
  | StreamingContentEvent
  | StreamingEndEvent
  | StreamingErrorEvent;

export interface ThreadListProps {
  threads: Thread[];
  activeThreadId: string | null;
  onSelectThread: (threadId: string) => void;
  onNewThread: () => void;
  onDeleteThread: (threadId: string) => void;
  isLoading: boolean;
}

export interface MessageListProps {
  messages: Message[];
  isStreaming: boolean;
  streamingContent: string;
  streamingMetadata?: Partial<MessageMetadata>;
}

export interface UserMessageProps {
  content: string;
  timestamp: string;
}

export interface AssistantMessageProps {
  content: string;
  timestamp: string;
  metadata?: MessageMetadata;
  isStreaming?: boolean;
}

export interface ReasoningStepsProps {
  steps: ReasoningStep[];
  isExpanded: boolean;
  onToggle: () => void;
}

export interface AgentDiscussionsProps {
  discussions: AgentDiscussion[];
  isExpanded: boolean;
  onToggle: () => void;
}

export interface ConfidenceIndicatorProps {
  score: number;
  showLabel?: boolean;
}

export interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  isDisabled: boolean;
  isLoading: boolean;
  placeholder?: string;
}

export interface QuickActionsProps {
  actions: QuickAction[];
  onActionClick: (action: QuickAction) => void;
}

export interface WelcomeMessageProps {
  onQuickAction: (query: string) => void;
}

export interface ChatContainerProps {
  children: React.ReactNode;
}

export interface ChatbotState {
  activeThreadId: string | null;
  messages: Message[];
  isStreaming: boolean;
  streamingContent: string;
  streamingMetadata: Partial<MessageMetadata>;
  inputValue: string;
  error: string | null;
}

export type ConfidenceLevel = 'high' | 'medium' | 'low';

export type GetConfidenceLevel = (score: number) => ConfidenceLevel;

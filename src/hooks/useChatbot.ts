import { useState, useCallback, useRef } from 'react';
import type {
  Message,
  MessageMetadata,
  ReasoningStep,
  AgentDiscussion,
  StreamingEvent,
  ChatbotState,
} from '@/types/chatbot';
import {
  sendMessageStreaming,
  generateTempMessageId,
  isOnline,
} from '@/services/chatbotApi';

const initialState: ChatbotState = {
  activeThreadId: null,
  messages: [],
  isStreaming: false,
  streamingContent: '',
  streamingMetadata: {},
  inputValue: '',
  error: null,
};

export interface UseChatbotReturn {
  messages: Message[];
  isStreaming: boolean;
  streamingContent: string;
  streamingMetadata: Partial<MessageMetadata>;
  inputValue: string;
  error: string | null;
  activeThreadId: string | null;
  setInputValue: (value: string) => void;
  sendMessage: () => Promise<void>;
  retryLastMessage: () => Promise<void>;
  clearError: () => void;
  setActiveThread: (threadId: string | null, messages?: Message[]) => void;
  clearMessages: () => void;
}

export function useChatbot(): UseChatbotReturn {
  const [state, setState] = useState<ChatbotState>(initialState);
  const lastMessageRef = useRef<string>('');
  const abortControllerRef = useRef<AbortController | null>(null);

  const setInputValue = useCallback((value: string) => {
    setState((prev) => ({ ...prev, inputValue: value }));
  }, []);

  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }));
  }, []);

  const setActiveThread = useCallback((threadId: string | null, messages?: Message[]) => {
    setState((prev) => ({
      ...prev,
      activeThreadId: threadId,
      messages: messages || [],
      streamingContent: '',
      streamingMetadata: {},
      error: null,
    }));
  }, []);

  const clearMessages = useCallback(() => {
    setState((prev) => ({
      ...prev,
      messages: [],
      streamingContent: '',
      streamingMetadata: {},
    }));
  }, []);

  const handleStreamingEvent = useCallback((event: StreamingEvent) => {
    const eventData = event.data || event;

    switch (event.type) {
    case 'start':
      setState((prev) => {
        const threadId = (eventData as { thread_id?: string }).thread_id;
        return {
          ...prev,
          isStreaming: true,
          streamingContent: '',
          streamingMetadata: {},
          ...(threadId && !prev.activeThreadId ? { activeThreadId: threadId } : {}),
        };
      });
      break;

    case 'reasoning_step':
      setState((prev) => {
        const currentSteps = prev.streamingMetadata.reasoning_steps || [];
        const stepData = ((event as unknown as { step?: ReasoningStep }).step || eventData) as ReasoningStep;
        const existingIndex = currentSteps.findIndex(
          (s) => s.step_number === stepData.step_number
        );

        let updatedSteps: ReasoningStep[];
        if (existingIndex >= 0) {
          updatedSteps = [...currentSteps];
          updatedSteps[existingIndex] = stepData;
        } else {
          updatedSteps = [...currentSteps, stepData];
        }

        return {
          ...prev,
          streamingMetadata: {
            ...prev.streamingMetadata,
            reasoning_steps: updatedSteps,
          },
        };
      });
      break;

    case 'agent_discussion':
      setState((prev) => {
        const currentDiscussions = prev.streamingMetadata.agent_discussions || [];
        const discussionData = ((event as unknown as { discussion?: AgentDiscussion }).discussion || eventData) as AgentDiscussion;
        return {
          ...prev,
          streamingMetadata: {
            ...prev.streamingMetadata,
            agent_discussions: [...currentDiscussions, discussionData],
          },
        };
      });
      break;

    case 'confidence_update':
      setState((prev) => {
        const confidence = (event as unknown as { confidence?: number }).confidence ??
                            (eventData as { confidence_score?: number }).confidence_score;
        return {
          ...prev,
          streamingMetadata: {
            ...prev.streamingMetadata,
            confidence_score: confidence,
          },
        };
      });
      break;

    case 'selected_tools':
      setState((prev) => {
        const tools = (event as unknown as { tools?: string[] }).tools ??
                       (eventData as { tools?: string[] }).tools;
        return {
          ...prev,
          streamingMetadata: {
            ...prev.streamingMetadata,
            selected_tools: tools,
          },
        };
      });
      break;

    case 'content':
      setState((prev) => {
        const content = (event as unknown as { content?: string }).content ??
                         (eventData as { content?: string }).content ?? '';
        return {
          ...prev,
          streamingContent: prev.streamingContent + content,
        };
      });
      break;

    case 'end':
      setState((prev) => {
        const messageId = (eventData as { message_id?: string }).message_id;
        const assistantMessage: Message = {
          id: messageId || generateTempMessageId(),
          role: 'assistant',
          content: prev.streamingContent,
          created_at: new Date().toISOString(),
          metadata: prev.streamingMetadata as MessageMetadata,
        };

        return {
          ...prev,
          messages: [...prev.messages, assistantMessage],
          isStreaming: false,
          streamingContent: '',
          streamingMetadata: {},
        };
      });
      break;

    case 'error':
      setState((prev) => {
        const errorMsg = (event as unknown as { message?: string }).message ??
                          (eventData as { error?: string }).error ??
                          'An error occurred during streaming';
        return {
          ...prev,
          isStreaming: false,
          error: errorMsg,
        };
      });
      break;
    }
  }, []);

  const sendMessage = useCallback(async () => {
    const message = state.inputValue.trim();

    if (!message) return;

    if (!isOnline()) {
      setState((prev) => ({
        ...prev,
        error: 'You are offline. Please check your connection.',
      }));
      return;
    }

    lastMessageRef.current = message;

    const userMessage: Message = {
      id: generateTempMessageId(),
      role: 'user',
      content: message,
      created_at: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      messages: [...prev.messages, userMessage],
      inputValue: '',
      isStreaming: true,
      error: null,
    }));

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    try {
      await sendMessageStreaming({
        threadId: state.activeThreadId || undefined,
        message,
        onEvent: handleStreamingEvent,
        onError: (error) => {
          setState((prev) => ({
            ...prev,
            isStreaming: false,
            error: error.message,
          }));
        },
        onComplete: () => {},
      });
    } catch (error) {
      setState((prev) => ({
        ...prev,
        isStreaming: false,
        error: error instanceof Error ? error.message : 'Failed to send message',
      }));
    }
  }, [state.inputValue, state.activeThreadId, handleStreamingEvent]);

  const retryLastMessage = useCallback(async () => {
    const lastMessage = lastMessageRef.current;
    if (!lastMessage) return;

    setState((prev) => {
      const messages = [...prev.messages];
      const lastMsg = messages[messages.length - 1];
      if (messages.length > 0 && lastMsg && lastMsg.role === 'user') {
        messages.pop();
      }
      return {
        ...prev,
        messages,
        inputValue: lastMessage,
        error: null,
      };
    });

    await new Promise((resolve) => setTimeout(resolve, 100));
    await sendMessage();
  }, [sendMessage]);

  return {
    messages: state.messages,
    isStreaming: state.isStreaming,
    streamingContent: state.streamingContent,
    streamingMetadata: state.streamingMetadata,
    inputValue: state.inputValue,
    error: state.error,
    activeThreadId: state.activeThreadId,
    setInputValue,
    sendMessage,
    retryLastMessage,
    clearError,
    setActiveThread,
    clearMessages,
  };
}

export default useChatbot;

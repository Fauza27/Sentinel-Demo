import React from 'react';
import { useEffect, useCallback } from 'react';
import { useAuth, getAndClearRedirectThread } from '@/hooks/useAuth';
import { useChatbot } from '@/hooks/useChatbot';
import { useThreads } from '@/hooks/useThreads';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import {
  ChatContainer,
  ThreadList,
  MessageList,
  ChatInput,
  WelcomeMessage,
  QuickActions,
  OfflineBanner,
  ErrorMessage,
} from '@/components/chatbot';
import type { QuickAction } from '@/types/chatbot';
import {
  Wrench,
  Activity,
  FileText,
  HelpCircle
} from 'lucide-react';

const defaultQuickActions: QuickAction[] = [
  {
    id: 'check-status',
    label: 'Check Machine Status',
    icon: Activity,
    query: 'How many machines are currently in healthy condition?',
  },
  {
    id: 'maintenance-schedule',
    label: 'Maintenance Schedule',
    icon: Wrench,
    query: 'Which machine needs the most maintenance?',
  },
  {
    id: 'generate-report',
    label: 'Generate Report',
    icon: FileText,
    query: 'Create a weekly report',
  },
  {
    id: 'help',
    label: 'Help',
    icon: HelpCircle,
    query: 'Hi',
  },
];

export function ChatbotPage() {
  const { logout } = useAuth();
  const { isOffline } = useOnlineStatus();

  const {
    messages,
    isStreaming,
    streamingContent,
    streamingMetadata,
    inputValue,
    error: chatError,
    activeThreadId,
    setInputValue,
    sendMessage,
    retryLastMessage,
    setActiveThread,
  } = useChatbot();

  const {
    threads,
    isLoading: threadsLoading,
    error: threadsError,
    createNewThread,
    removeThread,
    loadThreadMessages,
  } = useThreads();

  const handleAuthError = useCallback((error: string) => {
    if (error.includes('Authentication expired') || error.includes('Please login')) {
      logout('Your session has expired. Please login again.');
    }
  }, [logout]);

  useEffect(() => {
    if (chatError) {
      handleAuthError(chatError);
    }
  }, [chatError, handleAuthError]);

  useEffect(() => {
    const savedThreadId = getAndClearRedirectThread();
    if (savedThreadId && !activeThreadId) {
      loadThreadMessages(savedThreadId).then((messages) => {
        setActiveThread(savedThreadId, messages);
      });
    }
  }, [activeThreadId, loadThreadMessages, setActiveThread]);

  const handleSelectThread = useCallback(async (threadId: string) => {
    const messages = await loadThreadMessages(threadId);
    setActiveThread(threadId, messages);
  }, [loadThreadMessages, setActiveThread]);

  const handleNewThread = useCallback(async () => {
    const newThread = await createNewThread();
    if (newThread) {
      setActiveThread(newThread.thread_id, []);
    }
  }, [createNewThread, setActiveThread]);

  const handleDeleteThread = useCallback(async (threadId: string) => {
    await removeThread(threadId);
    if (activeThreadId === threadId) {
      setActiveThread(null, []);
    }
  }, [removeThread, activeThreadId, setActiveThread]);

  const handleQuickAction = useCallback((action: QuickAction) => {
    setInputValue(action.query);
    if (action.autoSend) {
      setTimeout(() => sendMessage(), 100);
    }
  }, [setInputValue, sendMessage]);

  const handleSend = useCallback(() => {
    sendMessage();
  }, [sendMessage]);

  const showWelcome = messages.length === 0 && !isStreaming;
  const displayError = chatError || (threadsError?.message ?? null);

  return (
    <div className="h-[calc(100vh-3.5rem)] md:h-screen">
      <ChatContainer>
        <ThreadList
          threads={threads}
          activeThreadId={activeThreadId}
          onSelectThread={handleSelectThread}
          onNewThread={handleNewThread}
          onDeleteThread={handleDeleteThread}
          isLoading={threadsLoading}
        />

        <div className="flex flex-1 flex-col h-full max-h-full min-h-0 min-w-0">
          <OfflineBanner isOffline={isOffline} />

          {displayError && (
            <div className="mx-4 mt-4">
              <ErrorMessage
                message={displayError}
                onRetry={chatError ? retryLastMessage : undefined}
              />
            </div>
          )}

          <div className="flex-1 min-h-0 overflow-y-auto">
            {showWelcome ? (
              <WelcomeMessage
                onQuickAction={(query: string) => {
                  setInputValue(query);
                }}
              />
            ) : (
              <MessageList
                messages={messages}
                isStreaming={isStreaming}
                streamingContent={streamingContent}
                streamingMetadata={streamingMetadata}
              />
            )}
          </div>

          {!showWelcome && !isStreaming && (
            <QuickActions
              actions={defaultQuickActions}
              onActionClick={handleQuickAction}
            />
          )}

          <div className="border-t border-border p-4">
            <ChatInput
              value={inputValue}
              onChange={setInputValue}
              onSend={handleSend}
              isDisabled={isOffline}
              isLoading={isStreaming}
              placeholder={
                isOffline
                  ? 'You are offline...'
                  : 'Ask about maintenance, predictions, or machine status...'
              }
            />
          </div>
        </div>
      </ChatContainer>
    </div>
  );
}

export default ChatbotPage;

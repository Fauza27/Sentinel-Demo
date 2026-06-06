import * as React from 'react';
import { cn } from '@/lib/utils';
import { UserMessage } from './UserMessage';
import { AssistantMessage } from './AssistantMessage';
import type { MessageListProps, Message } from '@/types/chatbot';

export function isUserMessage(message: Message): boolean {
  return message.role === 'user';
}

export function isAssistantMessage(message: Message): boolean {
  return message.role === 'assistant';
}

export function MessageList({
  messages,
  isStreaming,
  streamingContent,
  streamingMetadata,
}: MessageListProps) {
  const messagesEndRef = React.useRef<HTMLDivElement>(null);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [shouldAutoScroll, setShouldAutoScroll] = React.useState(true);

  const scrollToBottom = React.useCallback(() => {
    if (messagesEndRef.current && shouldAutoScroll) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [shouldAutoScroll]);

  React.useEffect(() => {
    scrollToBottom();
  }, [messages, streamingContent, scrollToBottom]);

  const handleScroll = React.useCallback(() => {
    if (!containerRef.current) return;

    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 50;
    setShouldAutoScroll(isAtBottom);
  }, []);

  return (
    <div
      ref={containerRef}
      className={cn(
        'flex-1 overflow-y-auto p-4 space-y-4',
        'scrollbar-thin scrollbar-thumb-border scrollbar-track-transparent'
      )}
      onScroll={handleScroll}
      data-testid="message-list"
      role="log"
      aria-live="polite"
      aria-label="Chat messages"
    >
      {messages.map((message) => (
        <div key={message.id} data-testid={`message-${message.id}`}>
          {isUserMessage(message) ? (
            <UserMessage
              content={message.content}
              timestamp={message.created_at}
            />
          ) : (
            <AssistantMessage
              content={message.content}
              timestamp={message.created_at}
              metadata={message.metadata}
              isStreaming={false}
            />
          )}
        </div>
      ))}

      {isStreaming && (
        <div data-testid="streaming-message">
          <AssistantMessage
            content={streamingContent}
            timestamp={new Date().toISOString()}
            metadata={streamingMetadata as import('@/types/chatbot').MessageMetadata | undefined}
            isStreaming={true}
          />
        </div>
      )}

      <div ref={messagesEndRef} data-testid="messages-end" />
    </div>
  );
}

export default MessageList;

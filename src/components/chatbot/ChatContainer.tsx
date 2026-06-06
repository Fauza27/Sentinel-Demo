import * as React from 'react';
import { cn } from '@/lib/utils';
import type { ChatContainerProps } from '@/types/chatbot';

export function ChatContainer({ children }: ChatContainerProps) {
  return (
    <div
      className={cn(
        'flex h-full max-h-full w-full overflow-hidden',
        'bg-background'
      )}
      data-testid="chat-container"
    >
      {children}
    </div>
  );
}

interface ChatAreaProps {
  children: React.ReactNode;
  className?: string;
}

export function ChatArea({ children, className }: ChatAreaProps) {
  return (
    <div
      className={cn(
        'flex flex-1 flex-col h-full min-w-0 overflow-hidden',
        className
      )}
      data-testid="chat-area"
    >
      {children}
    </div>
  );
}

interface ChatHeaderProps {
  children: React.ReactNode;
  className?: string;
}

export function ChatHeader({ children, className }: ChatHeaderProps) {
  return (
    <div
      className={cn(
        'flex items-center gap-2 px-4 py-3 border-b border-border/50 shrink-0',
        className
      )}
      data-testid="chat-header"
    >
      {children}
    </div>
  );
}

interface ChatMessagesProps {
  children: React.ReactNode;
  className?: string;
}

export function ChatMessages({ children, className }: ChatMessagesProps) {
  return (
    <div
      className={cn(
        'flex-1 overflow-y-auto',
        className
      )}
      data-testid="chat-messages"
    >
      {children}
    </div>
  );
}

interface ChatFooterProps {
  children: React.ReactNode;
  className?: string;
}

export function ChatFooter({ children, className }: ChatFooterProps) {
  return (
    <div
      className={cn(
        'shrink-0 border-t border-border/50 p-4',
        className
      )}
      data-testid="chat-footer"
    >
      {children}
    </div>
  );
}

export default ChatContainer;

import * as React from 'react';
import { cn } from '@/lib/utils';
import type { UserMessageProps } from '@/types/chatbot';

export function formatTimestamp(timestamp: string): string {
  try {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

export function UserMessage({ content, timestamp }: UserMessageProps) {
  const formattedTime = formatTimestamp(timestamp);

  return (
    <div
      className="flex justify-end mb-4"
      data-testid="user-message"
    >
      <div className="max-w-[80%] md:max-w-[70%]">
        <div
          className={cn(
            'px-4 py-3 rounded-2xl rounded-br-md',
            'bg-primary text-primary-foreground',
            'break-words whitespace-pre-wrap'
          )}
        >
          {content}
        </div>
        {formattedTime && (
          <div className="text-xs text-muted-foreground mt-1 text-right">
            {formattedTime}
          </div>
        )}
      </div>
    </div>
  );
}

export default UserMessage;

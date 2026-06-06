import * as React from 'react';
import { Send, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { ChatInputProps } from '@/types/chatbot';

export function isValidMessage(message: string): boolean {
  return message.trim().length > 0;
}

export function ChatInput({
  value,
  onChange,
  onSend,
  isDisabled,
  isLoading,
  placeholder = 'Type your message...',
}: ChatInputProps) {
  const inputRef = React.useRef<HTMLTextAreaElement>(null);

  const canSend = isValidMessage(value) && !isDisabled && !isLoading;

  const handleSend = React.useCallback(() => {
    if (canSend) {
      onSend();
    }
  }, [canSend, onSend]);

  const handleKeyDown = React.useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend]
  );

  const handleChange = React.useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      onChange(e.target.value);
    },
    [onChange]
  );

  React.useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
      inputRef.current.style.height = `${Math.min(inputRef.current.scrollHeight, 150)}px`;
    }
  }, [value]);

  return (
    <div className="p-4 border-t border-border bg-card/50 rounded-[32px]">
      <style>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
      <div className="relative w-full flex items-end">
        <textarea
          ref={inputRef}
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={isDisabled || isLoading}
          rows={1}
          className={cn(
            'w-full min-h-[54px] max-h-[150px] py-4 pl-5 pr-14',
            'bg-input/30 border border-input',
            'text-foreground placeholder:text-muted-foreground',
            'resize-none outline-none transition-all',
            'rounded-[26px]',
            'focus:border-ring focus:ring-ring/20 focus:ring-4',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            'hide-scrollbar'
          )}
          aria-label="Chat message input"
          data-testid="chat-input"
        />

        <div className="absolute right-1.5 bottom-1.5">
          <Button
            onClick={handleSend}
            disabled={!canSend}
            size="icon"
            className={cn(
              'h-10 w-10 rounded-full shrink-0 transition-all duration-200',
              'bg-primary hover:bg-primary/90 shadow-sm',
              !canSend ? 'opacity-50 cursor-not-allowed' : 'opacity-100 hover:scale-105'
            )}
            aria-label={isLoading ? 'Sending message' : 'Send message'}
            data-testid="send-button"
          >
            {isLoading ? (
              <Loader2 className="h-5 w-5 animate-spin text-primary-foreground" />
            ) : (
              <Send className="h-5 w-5 text-primary-foreground ml-0.5" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default ChatInput;

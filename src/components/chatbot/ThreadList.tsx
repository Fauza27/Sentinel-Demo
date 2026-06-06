import * as React from 'react';
import { Plus, Trash2, MessageSquare, Loader2, PanelLeftClose, PanelLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/useMobile';
import type { ThreadListProps, Thread } from '@/types/chatbot';

export function formatThreadTimestamp(timestamp: string): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } else if (diffDays === 1) {
    return 'Yesterday';
  } else if (diffDays < 7) {
    return date.toLocaleDateString([], { weekday: 'short' });
  } else {
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  }
}

interface ThreadItemProps {
  thread: Thread;
  isActive: boolean;
  onSelect: () => void;
  onDelete: () => void;
  isDeleting?: boolean;
}

function ThreadItem({ thread, isActive, onSelect, onDelete, isDeleting }: ThreadItemProps) {
  const [showDeleteConfirm, setShowDeleteConfirm] = React.useState(false);

  const handleDeleteClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (showDeleteConfirm) {
      onDelete();
      setShowDeleteConfirm(false);
    } else {
      setShowDeleteConfirm(true);
    }
  };

  const handleCancelDelete = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setShowDeleteConfirm(false);
  };

  React.useEffect(() => {
    if (showDeleteConfirm) {
      const timer = setTimeout(() => setShowDeleteConfirm(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [showDeleteConfirm]);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => e.key === 'Enter' && onSelect()}
      className={cn(
        'group flex items-center gap-3 rounded-lg px-3 py-2.5 cursor-pointer transition-colors',
        'hover:bg-purple-500/10',
        isActive && 'bg-purple-500/20 border border-purple-500/30'
      )}
      data-testid={`thread-item-${thread.thread_id}`}
      data-active={isActive}
    >
      <MessageSquare className="h-4 w-4 shrink-0 text-purple-500" />

      <div className="flex-1 min-w-0">
        <p className={cn(
          'text-sm truncate',
          isActive ? 'text-foreground font-medium' : 'text-muted-foreground'
        )}>
          {thread.title || 'New Conversation'}
        </p>
        <p className="text-xs text-muted-foreground/70 mt-0.5">
          {formatThreadTimestamp(thread.updated_at)}
        </p>
      </div>

      <div className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
        {showDeleteConfirm ? (
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleDeleteClick}
              disabled={isDeleting}
              className="h-6 w-6 text-red-500 hover:text-red-400 hover:bg-red-500/10"
              aria-label="Confirm delete"
            >
              {isDeleting ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <Trash2 className="h-3 w-3" />
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleCancelDelete}
              className="h-6 w-6 text-muted-foreground hover:text-foreground"
              aria-label="Cancel delete"
            >
              ✕
            </Button>
          </div>
        ) : (
          <Button
            variant="ghost"
            size="icon"
            onClick={handleDeleteClick}
            className="h-6 w-6 text-muted-foreground hover:text-red-500 hover:bg-red-500/10"
            aria-label="Delete thread"
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        )}
      </div>
    </div>
  );
}

interface ThreadListContentProps extends ThreadListProps {
  onClose?: () => void;
}

function ThreadListContent({
  threads,
  activeThreadId,
  onSelectThread,
  onNewThread,
  onDeleteThread,
  isLoading,
  onClose,
}: ThreadListContentProps) {
  const handleSelectThread = (threadId: string) => {
    onSelectThread(threadId);
    onClose?.();
  };

  const handleNewThread = () => {
    onNewThread();
    onClose?.();
  };

  return (
    <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
      <div className="flex items-center justify-between px-3 py-3 border-b border-border/50">
        <h2 className="text-sm font-semibold text-foreground">Conversations</h2>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleNewThread}
          className="h-8 gap-1.5 text-purple-500 hover:text-purple-400 hover:bg-purple-500/10"
          data-testid="new-thread-button"
        >
          <Plus className="h-4 w-4" />
          <span className="text-xs">New</span>
        </Button>
      </div>

      <div
        className="flex-1 min-h-0 px-2 py-2 space-y-1"
        style={{
          overflowY: 'auto',
          overflowX: 'hidden',
          scrollbarWidth: 'thin',
          scrollbarColor: 'rgba(168, 85, 247, 0.4) transparent',
        }}
      >
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-5 w-5 animate-spin text-purple-500" />
          </div>
        ) : threads.length === 0 ? (
          <div className="text-center py-8 px-4">
            <MessageSquare className="h-8 w-8 mx-auto text-muted-foreground/50 mb-2" />
            <p className="text-sm text-muted-foreground">No conversations yet</p>
            <p className="text-xs text-muted-foreground/70 mt-1">
              Start a new conversation to begin
            </p>
          </div>
        ) : (
          threads.map((thread) => (
            <ThreadItem
              key={thread.thread_id}
              thread={thread}
              isActive={thread.thread_id === activeThreadId}
              onSelect={() => handleSelectThread(thread.thread_id)}
              onDelete={() => onDeleteThread(thread.thread_id)}
            />
          ))
        )}
      </div>
    </div>
  );
}

export function ThreadList(props: ThreadListProps) {
  const isMobile = useIsMobile();
  const [isOpen, setIsOpen] = React.useState(false);
  const [isCollapsed, setIsCollapsed] = React.useState(false);

  if (isMobile) {
    return (
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0 text-purple-500 hover:text-purple-400 hover:bg-purple-500/10"
            aria-label="Open thread list"
            data-testid="thread-list-mobile-trigger"
          >
            <PanelLeft className="h-5 w-5" />
          </Button>
        </SheetTrigger>
        <SheetContent
          side="left"
          className="w-72 p-0 bg-card border-r border-border/50"
        >
          <SheetHeader className="sr-only">
            <SheetTitle>Conversations</SheetTitle>
          </SheetHeader>
          <ThreadListContent {...props} onClose={() => setIsOpen(false)} />
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <div
      className={cn(
        'flex flex-col h-full max-h-full min-h-0 bg-card/50 border-r border-border/50 transition-all duration-300 shrink-0',
        isCollapsed ? 'w-12' : 'w-64'
      )}
      data-testid="thread-list-desktop"
    >
      {isCollapsed ? (
        <div className="flex flex-col items-center py-3 gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsCollapsed(false)}
            className="text-purple-500 hover:text-purple-400 hover:bg-purple-500/10"
            aria-label="Expand thread list"
          >
            <PanelLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={props.onNewThread}
            className="text-purple-500 hover:text-purple-400 hover:bg-purple-500/10"
            aria-label="New thread"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-end px-2 py-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsCollapsed(true)}
              className="text-muted-foreground hover:text-foreground"
              aria-label="Collapse thread list"
            >
              <PanelLeftClose className="h-4 w-4" />
            </Button>
          </div>
          <ThreadListContent {...props} />
        </>
      )}
    </div>
  );
}

export default ThreadList;

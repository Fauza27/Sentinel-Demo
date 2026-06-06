import { useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Thread, Message } from '@/types/chatbot';
import {
  getThreads,
  createThread,
  deleteThread,
  getMessages,
} from '@/services/chatbotApi';

const QUERY_KEYS = {
  threads: ['chatbot', 'threads'] as const,
  messages: (threadId: string) => ['chatbot', 'messages', threadId] as const,
};

export interface UseThreadsReturn {
  threads: Thread[];
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  createNewThread: (title?: string) => Promise<Thread | null>;
  removeThread: (threadId: string) => Promise<boolean>;
  loadThreadMessages: (threadId: string) => Promise<Message[]>;
  refetchThreads: () => Promise<void>;
  isCreating: boolean;
  isDeleting: boolean;
}

export function useThreads(): UseThreadsReturn {
  const queryClient = useQueryClient();

  const {
    data: threadsData,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: QUERY_KEYS.threads,
    queryFn: async () => {
      const response = await getThreads();
      return response.threads;
    },
    staleTime: 30000,
    refetchOnWindowFocus: true,
  });

  const createMutation = useMutation({
    mutationFn: async (title?: string) => {
      const response = await createThread(title);
      return {
        thread_id: response.thread_id,
        title: response.title,
        updated_at: response.created_at,
        is_active: true,
      } as Thread;
    },
    onSuccess: (newThread) => {
      queryClient.setQueryData<Thread[]>(QUERY_KEYS.threads, (old) => {
        if (!old) return [newThread];
        return [newThread, ...old];
      });
    },
    onError: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.threads });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (threadId: string) => {
      await deleteThread(threadId);
      return threadId;
    },
    onMutate: async (threadId) => {
      await queryClient.cancelQueries({ queryKey: QUERY_KEYS.threads });
      const previousThreads = queryClient.getQueryData<Thread[]>(QUERY_KEYS.threads);

      queryClient.setQueryData<Thread[]>(QUERY_KEYS.threads, (old) => {
        if (!old) return [];
        return old.filter((t) => t.thread_id !== threadId);
      });

      return { previousThreads };
    },
    onError: (_err, _threadId, context) => {
      if (context?.previousThreads) {
        queryClient.setQueryData(QUERY_KEYS.threads, context.previousThreads);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.threads });
    },
  });

  const createNewThread = useCallback(async (title?: string): Promise<Thread | null> => {
    try {
      const thread = await createMutation.mutateAsync(title);
      return thread;
    } catch {
      return null;
    }
  }, [createMutation]);

  const removeThread = useCallback(async (threadId: string): Promise<boolean> => {
    try {
      await deleteMutation.mutateAsync(threadId);
      return true;
    } catch {
      return false;
    }
  }, [deleteMutation]);

  const loadThreadMessages = useCallback(async (threadId: string): Promise<Message[]> => {
    try {
      const response = await getMessages(threadId);
      queryClient.setQueryData(QUERY_KEYS.messages(threadId), response.messages);
      return response.messages;
    } catch {
      return [];
    }
  }, [queryClient]);

  const refetchThreads = useCallback(async (): Promise<void> => {
    await refetch();
  }, [refetch]);

  return {
    threads: threadsData || [],
    isLoading,
    isError,
    error: error as Error | null,
    createNewThread,
    removeThread,
    loadThreadMessages,
    refetchThreads,
    isCreating: createMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
}

export default useThreads;

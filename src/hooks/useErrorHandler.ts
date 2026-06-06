import { useCallback, useRef, useState, useMemo } from 'react';
import { errorHandler, type ErrorContext, type RetryOptions } from '../utils/errorHandler';

export interface UseErrorHandlerOptions {
  component?: string;
  defaultRetryOptions?: Partial<RetryOptions>;
}

export function useErrorHandler(options: UseErrorHandlerOptions = {}) {
  // Stabilize options to prevent re-renders
  const componentRef = useRef(options.component);
  const defaultRetryOptionsRef = useRef(options.defaultRetryOptions);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Create error context with component info
  const createContext = useCallback((operation: string, metadata?: Record<string, any>): ErrorContext => ({
    operation,
    component: componentRef.current,
    timestamp: new Date().toISOString(),
    metadata
  }), []);

  // Handle error with context
  const handleError = useCallback((error: Error, operation: string, metadata?: Record<string, any>) => {
    const context = createContext(operation, metadata);
    errorHandler.handle(error, context);
  }, [createContext]);

  // Execute operation with error handling and retry
  const executeWithRetry = useCallback(async <T>(
    operation: () => Promise<T>,
    operationName: string,
    options?: {
      retryOptions?: Partial<RetryOptions>;
      metadata?: Record<string, any>;
      abortSignal?: AbortSignal;
    }
  ): Promise<T> => {
    const context = createContext(operationName, options?.metadata);
    const retryOptions = { ...defaultRetryOptionsRef.current, ...options?.retryOptions };

    // Create abort controller if not provided
    if (!options?.abortSignal) {
      abortControllerRef.current = new AbortController();
    }

    try {
      return await errorHandler.executeWithRetry(
        async () => {
          // Check if operation was aborted
          const signal = options?.abortSignal || abortControllerRef.current?.signal;
          if (signal?.aborted) {
            throw new Error('Operation was aborted');
          }

          return await operation();
        },
        context,
        retryOptions
      );
    } finally {
      // Clean up abort controller
      if (abortControllerRef.current && !options?.abortSignal) {
        abortControllerRef.current = null;
      }
    }
  }, [createContext]);

  // Execute operation with basic error handling (no retry)
  const executeWithErrorHandling = useCallback(async <T>(
    operation: () => Promise<T>,
    operationName: string,
    metadata?: Record<string, any>
  ): Promise<T> => {
    try {
      return await operation();
    } catch (error) {
      handleError(error as Error, operationName, metadata);
      throw error;
    }
  }, [handleError]);

  // Abort current operation
  const abortOperation = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  }, []);

  // Show success message
  const showSuccess = useCallback((message: string, options?: { duration?: number; action?: { label: string; onClick: () => void } }) => {
    errorHandler.showSuccess(message, options);
  }, []);

  // Show loading message
  const showLoading = useCallback((message: string, options?: { duration?: number }) => {
    errorHandler.showLoading(message, options);
  }, []);

  // Show info message
  const showInfo = useCallback((message: string, options?: { duration?: number }) => {
    errorHandler.showInfo(message, options);
  }, []);

  // Show warning message
  const showWarning = useCallback((message: string, options?: { duration?: number }) => {
    errorHandler.showWarning(message, options);
  }, []);

  // Cleanup on unmount
  const cleanup = useCallback(() => {
    abortOperation();
  }, [abortOperation]);

  // Memoize the return object to prevent unnecessary re-renders
  return useMemo(() => ({
    handleError,
    executeWithRetry,
    executeWithErrorHandling,
    abortOperation,
    showSuccess,
    showLoading,
    showInfo,
    showWarning,
    cleanup
  }), [
    handleError,
    executeWithRetry,
    executeWithErrorHandling,
    abortOperation,
    showSuccess,
    showLoading,
    showInfo,
    showWarning,
    cleanup
  ]);
}

// Hook for handling async operations with loading state
export function useAsyncOperation<T = any>(options: UseErrorHandlerOptions = {}) {
  const errorHandler = useErrorHandler(options);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [data, setData] = useState<T | null>(null);

  const execute = useCallback(async (
    operation: () => Promise<T>,
    operationName: string,
    options?: {
      retryOptions?: Partial<RetryOptions>;
      metadata?: Record<string, any>;
      showLoadingToast?: boolean;
      loadingMessage?: string;
    }
  ): Promise<T | null> => {
    setIsLoading(true);
    setError(null);

    try {
      if (options?.showLoadingToast) {
        errorHandler.showLoading(options.loadingMessage || 'Memproses...');
      }

      const result = await errorHandler.executeWithRetry(
        operation,
        operationName,
        {
          retryOptions: options?.retryOptions,
          metadata: options?.metadata
        }
      );

      setData(result);
      return result;
    } catch (err) {
      const error = err as Error;
      setError(error);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [errorHandler]);

  const reset = useCallback(() => {
    setIsLoading(false);
    setError(null);
    setData(null);
  }, []);

  return {
    execute,
    reset,
    isLoading,
    error,
    data,
    ...errorHandler
  };
}

// Re-export for convenience
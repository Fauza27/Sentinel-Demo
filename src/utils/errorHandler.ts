// Centralized Error Handler
import { toast } from 'sonner';
import {
  APIError,
  NetworkError,
  AuthenticationError,
  ValidationError
} from '../services/api/tickets';

export interface ErrorContext {
  operation: string;
  component?: string;
  userId?: string;
  timestamp?: string;
  metadata?: Record<string, any>;
}

export interface RetryOptions {
  maxRetries: number;
  baseDelay: number;
  maxDelay: number;
  retryCondition?: (error: Error, attempt: number) => boolean;
}

export class ErrorHandler {
  private static instance: ErrorHandler;
  private errorLog: Array<{ error: Error; context: ErrorContext; timestamp: string }> = [];

  private constructor() {}

  static getInstance(): ErrorHandler {
    if (!ErrorHandler.instance) {
      ErrorHandler.instance = new ErrorHandler();
    }
    return ErrorHandler.instance;
  }

  /**
   * Handle errors with appropriate user feedback and logging
   */
  handle(error: Error, context: ErrorContext): void {
    const timestamp = new Date().toISOString();

    // Log error for debugging
    this.logError(error, context, timestamp);

    // Show appropriate user feedback
    this.showUserFeedback(error, context);

    // Handle specific error types
    this.handleSpecificErrors(error, context);
  }

  /**
   * Log error for debugging and monitoring
   */
  private logError(error: Error, context: ErrorContext, timestamp: string): void {
    const logEntry = {
      error,
      context: { ...context, timestamp },
      timestamp
    };

    this.errorLog.push(logEntry);

    // Keep only last 100 errors in memory
    if (this.errorLog.length > 100) {
      this.errorLog.shift();
    }

    // Console logging for development
    console.group(`🚨 Error in ${context.operation}`);
    console.error('Error:', error);
    console.error('Context:', context);
    console.error('Stack:', error.stack);
    console.groupEnd();

    // In production, you might want to send to monitoring service
    if (import.meta.env.PROD) {
      this.sendToMonitoring(logEntry);
    }
  }

  /**
   * Show appropriate user feedback based on error type
   */
  private showUserFeedback(error: Error, context: ErrorContext): void {
    if (error instanceof AuthenticationError) {
      toast.error('Sesi Anda telah berakhir. Silakan login kembali.', {
        duration: 5000,
        action: {
          label: 'Login',
          onClick: () => window.location.href = '/login'
        }
      });
      return;
    }

    if (error instanceof ValidationError) {
      const fieldMessage = error.field ? ` (${error.field})` : '';
      toast.error(`Data tidak valid${fieldMessage}: ${error.message}`, {
        duration: 4000
      });
      return;
    }

    if (error instanceof NetworkError) {
      toast.error('Koneksi bermasalah. Periksa koneksi internet Anda.', {
        duration: 4000,
        action: {
          label: 'Coba Lagi',
          onClick: () => window.location.reload()
        }
      });
      return;
    }

    if (error instanceof APIError) {
      if (error.status === 404) {
        toast.error('Data tidak ditemukan.');
        return;
      }

      if (error.status === 403) {
        toast.error('Anda tidak memiliki akses untuk melakukan operasi ini.');
        return;
      }

      if (error.status && error.status >= 500) {
        toast.error('Server sedang bermasalah. Silakan coba lagi nanti.', {
          duration: 5000,
          action: {
            label: 'Coba Lagi',
            onClick: () => window.location.reload()
          }
        });
        return;
      }
    }

    // Generic error message
    const operation = this.getOperationDisplayName(context.operation);
    toast.error(`Gagal ${operation}. Silakan coba lagi.`, {
      duration: 4000
    });
  }

  /**
   * Handle specific error types with custom logic
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  private handleSpecificErrors(error: Error, context: ErrorContext): void {
    if (error instanceof AuthenticationError) {
      // Clear auth tokens
      localStorage.removeItem('access_token');
      localStorage.removeItem('accessToken');
      sessionStorage.removeItem('access_token');
      sessionStorage.removeItem('accessToken');

      // Redirect to login after a short delay
      setTimeout(() => {
        window.location.href = '/login';
      }, 2000);
    }
  }

  /**
   * Get user-friendly operation display name
   */
  private getOperationDisplayName(operation: string): string {
    const operationMap: Record<string, string> = {
      'getTickets': 'memuat daftar tiket',
      'createTicket': 'membuat tiket',
      'updateTicket': 'memperbarui tiket',
      'deleteTicket': 'menghapus tiket',
      'cancelTicket': 'membatalkan tiket',
      'rescheduleTicket': 'menjadwal ulang tiket',
      'getTicketSummary': 'memuat ringkasan tiket',
      'getTicketAnalytics': 'memuat analitik tiket',
      'getTicketCalendar': 'memuat kalender tiket',
      'getTechnicianAvailability': 'memuat ketersediaan teknisi',
      'exportTickets': 'mengekspor data tiket',
      'optimizeSchedule': 'mengoptimalkan jadwal',
      'validateSchedule': 'memvalidasi jadwal'
    };

    return operationMap[operation] || operation;
  }

  /**
   * Send error to monitoring service (placeholder for production)
   */
  private sendToMonitoring(): void {
    // In production, send to monitoring service like Sentry, LogRocket, etc.
    // Example:
    // Sentry.captureException(logEntry.error, {
    //   contexts: { errorContext: logEntry.context }
    // });
  }

  /**
   * Get error logs for debugging
   */
  getErrorLogs(): Array<{ error: Error; context: ErrorContext; timestamp: string }> {
    return [...this.errorLog];
  }

  /**
   * Clear error logs
   */
  clearErrorLogs(): void {
    this.errorLog = [];
  }

  /**
   * Execute operation with retry logic
   */
  async executeWithRetry<T>(
    operation: () => Promise<T>,
    context: ErrorContext,
    options: Partial<RetryOptions> = {}
  ): Promise<T> {
    const defaultOptions: RetryOptions = {
      maxRetries: 3,
      baseDelay: 1000,
      maxDelay: 10000,
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      retryCondition: (error: Error, attempt: number) => {
        // Don't retry authentication or validation errors
        if (error instanceof AuthenticationError || error instanceof ValidationError) {
          return false;
        }

        // Retry network errors and server errors
        return error instanceof NetworkError ||
               (error instanceof APIError && error.status !== undefined && error.status >= 500);
      }
    };

    const retryOptions = { ...defaultOptions, ...options };
    let lastError: Error | undefined;

    for (let attempt = 0; attempt <= retryOptions.maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error as Error;

        // Check if we should retry
        if (attempt === retryOptions.maxRetries ||
            !retryOptions.retryCondition?.(lastError, attempt)) {
          break;
        }

        // Calculate delay with exponential backoff and jitter
        const baseDelay = retryOptions.baseDelay * Math.pow(2, attempt);
        const jitter = Math.random() * 0.1 * baseDelay; // 10% jitter
        const delay = Math.min(baseDelay + jitter, retryOptions.maxDelay);

        console.warn(`${context.operation} failed (attempt ${attempt + 1}), retrying in ${Math.round(delay)}ms:`, error);

        // Show retry notification for user awareness
        if (attempt > 0) {
          toast.loading(`Mencoba lagi... (${attempt + 1}/${retryOptions.maxRetries + 1})`, {
            duration: delay
          });
        }

        await this.sleep(delay);
      }
    }

    // Handle the final error
    if (lastError) {
      this.handle(lastError, context);
      throw lastError;
    }

    throw new Error(`Unknown error in ${context.operation}`);
  }

  /**
   * Sleep utility for retry delays
   */
  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Show success feedback
   */
  showSuccess(message: string, options?: { duration?: number; action?: { label: string; onClick: () => void } }): void {
    toast.success(message, {
      duration: options?.duration || 3000,
      action: options?.action
    });
  }

  /**
   * Show loading feedback
   */
  showLoading(message: string, options?: { duration?: number }): void {
    toast.loading(message, {
      duration: options?.duration || undefined
    });
  }

  /**
   * Show info feedback
   */
  showInfo(message: string, options?: { duration?: number }): void {
    toast.info(message, {
      duration: options?.duration || 3000
    });
  }

  /**
   * Show warning feedback
   */
  showWarning(message: string, options?: { duration?: number }): void {
    toast.warning(message, {
      duration: options?.duration || 4000
    });
  }
}

// Export singleton instance
export const errorHandler = ErrorHandler.getInstance();

// Convenience functions
export const handleError = (error: Error, context: ErrorContext) =>
  errorHandler.handle(error, context);

export const executeWithRetry = <T>(
  operation: () => Promise<T>,
  context: ErrorContext,
  options?: Partial<RetryOptions>
) => errorHandler.executeWithRetry(operation, context, options);

export const showSuccess = (message: string, options?: { duration?: number; action?: { label: string; onClick: () => void } }) =>
  errorHandler.showSuccess(message, options);

export const showLoading = (message: string, options?: { duration?: number }) =>
  errorHandler.showLoading(message, options);

export const showInfo = (message: string, options?: { duration?: number }) =>
  errorHandler.showInfo(message, options);

export const showWarning = (message: string, options?: { duration?: number }) =>
  errorHandler.showWarning(message, options);
import React from 'react';
import { AlertCircle, RefreshCw, Home, Bug, Wifi, Shield, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  APIError,
  NetworkError,
  AuthenticationError,
  ValidationError
} from '../../services/api/tickets';

export interface ErrorStateEnhancedProps {
  error: Error;
  onRetry?: () => void;
  onGoHome?: () => void;
  context?: string;
  className?: string;
}

export function ErrorStateEnhanced({
  error,
  onRetry,
  onGoHome,
  context = 'operasi',
  className = ''
}: ErrorStateEnhancedProps) {
  const getErrorInfo = () => {
    if (error instanceof AuthenticationError) {
      return {
        icon: Shield,
        title: 'Sesi Berakhir',
        message: 'Sesi Anda telah berakhir. Silakan login kembali untuk melanjutkan.',
        color: 'text-yellow-500',
        bgColor: 'bg-yellow-50 dark:bg-yellow-950/20',
        borderColor: 'border-yellow-200 dark:border-yellow-800',
        showRetry: false,
        primaryAction: {
          label: 'Login Kembali',
          onClick: () => window.location.href = '/login'
        }
      };
    }

    if (error instanceof NetworkError) {
      return {
        icon: Wifi,
        title: 'Masalah Koneksi',
        message: 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda dan coba lagi.',
        color: 'text-orange-500',
        bgColor: 'bg-orange-50 dark:bg-orange-950/20',
        borderColor: 'border-orange-200 dark:border-orange-800',
        showRetry: true,
        primaryAction: {
          label: 'Coba Lagi',
          onClick: onRetry || (() => window.location.reload())
        }
      };
    }

    if (error instanceof ValidationError) {
      return {
        icon: AlertTriangle,
        title: 'Data Tidak Valid',
        message: `Data yang dimasukkan tidak valid: ${error.message}`,
        color: 'text-blue-500',
        bgColor: 'bg-blue-50 dark:bg-blue-950/20',
        borderColor: 'border-blue-200 dark:border-blue-800',
        showRetry: false,
        primaryAction: {
          label: 'Kembali',
          onClick: onGoHome || (() => window.history.back())
        }
      };
    }

    if (error instanceof APIError) {
      if (error.status === 404) {
        return {
          icon: AlertCircle,
          title: 'Data Tidak Ditemukan',
          message: 'Data yang Anda cari tidak ditemukan atau telah dihapus.',
          color: 'text-gray-500',
          bgColor: 'bg-gray-50 dark:bg-gray-950/20',
          borderColor: 'border-gray-200 dark:border-gray-800',
          showRetry: false,
          primaryAction: {
            label: 'Kembali',
            onClick: onGoHome || (() => window.history.back())
          }
        };
      }

      if (error.status === 403) {
        return {
          icon: Shield,
          title: 'Akses Ditolak',
          message: 'Anda tidak memiliki izin untuk mengakses data ini.',
          color: 'text-red-500',
          bgColor: 'bg-red-50 dark:bg-red-950/20',
          borderColor: 'border-red-200 dark:border-red-800',
          showRetry: false,
          primaryAction: {
            label: 'Kembali',
            onClick: onGoHome || (() => window.history.back())
          }
        };
      }

      if (error.status && error.status >= 500) {
        return {
          icon: Bug,
          title: 'Server Bermasalah',
          message: 'Server sedang mengalami masalah. Tim teknis telah diberitahu dan sedang menangani masalah ini.',
          color: 'text-red-500',
          bgColor: 'bg-red-50 dark:bg-red-950/20',
          borderColor: 'border-red-200 dark:border-red-800',
          showRetry: true,
          primaryAction: {
            label: 'Coba Lagi',
            onClick: onRetry || (() => window.location.reload())
          }
        };
      }
    }

    // Generic error
    return {
      icon: AlertCircle,
      title: 'Terjadi Kesalahan',
      message: `Gagal ${context}. ${error.message || 'Silakan coba lagi atau hubungi administrator.'}`,
      color: 'text-red-500',
      bgColor: 'bg-red-50 dark:bg-red-950/20',
      borderColor: 'border-red-200 dark:border-red-800',
      showRetry: true,
      primaryAction: {
        label: 'Coba Lagi',
        onClick: onRetry || (() => window.location.reload())
      }
    };
  };

  const errorInfo = getErrorInfo();
  const Icon = errorInfo.icon;

  return (
    <div className={`flex items-center justify-center p-8 ${className}`}>
      <Card className={`max-w-md w-full ${errorInfo.bgColor} ${errorInfo.borderColor} border-2`}>
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center gap-3">
            <Icon className={`w-8 h-8 ${errorInfo.color}`} />
            {errorInfo.title}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-center">
          <p className="text-sm text-muted-foreground leading-relaxed">
            {errorInfo.message}
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              onClick={errorInfo.primaryAction.onClick}
              variant={errorInfo.showRetry ? 'default' : 'outline'}
              className="flex items-center gap-2"
            >
              {errorInfo.showRetry ? (
                <RefreshCw className="w-4 h-4" />
              ) : (
                <Home className="w-4 h-4" />
              )}
              {errorInfo.primaryAction.label}
            </Button>

            {onGoHome && errorInfo.showRetry && (
              <Button
                onClick={onGoHome}
                variant="outline"
                className="flex items-center gap-2"
              >
                <Home className="w-4 h-4" />
                Beranda
              </Button>
            )}
          </div>

          {process.env.NODE_ENV === 'development' && (
            <details className="mt-4 text-left">
              <summary className="cursor-pointer text-xs font-medium text-muted-foreground hover:text-foreground transition-colors">
                Detail Error (Development)
              </summary>
              <div className="mt-2 p-3 bg-muted/50 rounded-md">
                <p className="text-xs font-mono text-destructive break-all">
                  {error.message}
                </p>
                {error.stack && (
                  <pre className="mt-2 text-xs font-mono text-muted-foreground overflow-x-auto max-h-32">
                    {error.stack}
                  </pre>
                )}
              </div>
            </details>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
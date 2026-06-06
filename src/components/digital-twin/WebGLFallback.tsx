import React from 'react';
import { AlertTriangle, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface WebGLFallbackProps {
  /** Additional CSS classes */
  className?: string;
}

/**
 * Check if WebGL is supported in the browser
 */
export function isWebGLSupported(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

/**
 * WebGLFallback Component
 *
 * Displays a user-friendly message when WebGL is not available.
 * Includes suggestions for supported browsers and a link to more information.
 */
export function WebGLFallback({ className }: WebGLFallbackProps) {
  return (
    <div
      className={cn(
        'w-full h-full flex items-center justify-center',
        'bg-muted/20 rounded-lg',
        className
      )}
      data-testid="webgl-fallback"
    >
      <div className="flex flex-col items-center gap-4 text-center p-6 max-w-md">
        <AlertTriangle
          className="h-12 w-12 text-yellow-500"
          aria-hidden="true"
        />
        <div>
          <h3 className="text-lg font-semibold text-foreground mb-2">
            WebGL Not Supported
          </h3>
          <p className="text-sm text-muted-foreground mb-4">
            Your browser does not support WebGL, which is required for 3D visualization.
            Please try using a modern browser like Chrome, Firefox, or Edge.
          </p>
          <div className="flex flex-col gap-2 text-xs text-muted-foreground">
            <p>Supported browsers:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Google Chrome (version 9+)</li>
              <li>Mozilla Firefox (version 4+)</li>
              <li>Microsoft Edge (all versions)</li>
              <li>Safari (version 8+)</li>
            </ul>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          asChild
          className="mt-2"
        >
          <a
            href="https://get.webgl.org/"
            target="_blank"
            rel="noopener noreferrer"
            data-testid="webgl-info-link"
          >
            <ExternalLink className="h-4 w-4 mr-2" aria-hidden="true" />
            Check WebGL Support
          </a>
        </Button>
      </div>
    </div>
  );
}

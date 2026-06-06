import React from 'react';
import { Button } from '@/components/ui/button';
import { RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import type { ViewerControlsProps } from '@/types/digitalTwin';

export function ViewerControls({ onResetView, onZoomIn, onZoomOut }: ViewerControlsProps) {
  return (
    <div
      className="absolute bottom-4 right-4 flex flex-col gap-2 z-10"
      data-testid="viewer-controls"
    >
      {/* Reset View Button */}
      <Button
        variant="outline"
        size="icon"
        onClick={onResetView}
        title="Reset View"
        aria-label="Reset view to default position"
        data-testid="reset-view-button"
        className="bg-background/80 backdrop-blur-sm hover:bg-accent"
      >
        <RotateCcw className="h-4 w-4" />
      </Button>

      {/* Zoom In Button */}
      <Button
        variant="outline"
        size="icon"
        onClick={onZoomIn}
        title="Zoom In"
        aria-label="Zoom in"
        data-testid="zoom-in-button"
        className="bg-background/80 backdrop-blur-sm hover:bg-accent"
      >
        <ZoomIn className="h-4 w-4" />
      </Button>

      {/* Zoom Out Button */}
      <Button
        variant="outline"
        size="icon"
        onClick={onZoomOut}
        title="Zoom Out"
        aria-label="Zoom out"
        data-testid="zoom-out-button"
        className="bg-background/80 backdrop-blur-sm hover:bg-accent"
      >
        <ZoomOut className="h-4 w-4" />
      </Button>
    </div>
  );
}

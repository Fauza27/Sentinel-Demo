import React from 'react';
import { useRef, useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { MachineCanvas, type MachineCanvasRef } from './MachineCanvas';
import { MachineModel } from './MachineModel';
import { ViewerControls } from './ViewerControls';
import { WebGLFallback, isWebGLSupported } from './WebGLFallback';
import type { ThreeDViewerProps } from '@/types/digitalTwin';

function ViewerLoadingSkeleton() {
  return (
    <div
      className="w-full h-full flex items-center justify-center bg-muted/20 rounded-lg"
      data-testid="viewer-loading"
    >
      <div className="flex flex-col items-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="text-sm text-muted-foreground">Loading 3D Model...</span>
      </div>
    </div>
  );
}

export function ThreeDViewer({
  machineData,
  selectedPart,
  onPartSelect,
  isLoading
}: ThreeDViewerProps) {
  const canvasRef = useRef<MachineCanvasRef>(null);
  const [webGLSupported, setWebGLSupported] = useState(true);

  // Check WebGL support on mount
  useEffect(() => {
    setWebGLSupported(isWebGLSupported());
  }, []);

  // Handler functions for viewer controls
  const handleResetView = () => {
    canvasRef.current?.resetView();
  };

  const handleZoomIn = () => {
    canvasRef.current?.zoomIn();
  };

  const handleZoomOut = () => {
    canvasRef.current?.zoomOut();
  };

  // Handle part click from 3D model
  const handlePartClick = (partName: string) => {
    if (selectedPart === partName) {
      onPartSelect(null);
    } else {
      onPartSelect(partName);
    }
  };

  return (
    <Card
      className="h-full flex flex-col"
      data-testid="three-d-viewer"
    >
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center justify-between">
          <span>3D Machine View</span>
          <span className="text-sm font-normal text-muted-foreground">
            {machineData.product_id}
          </span>
        </CardTitle>
      </CardHeader>

      <CardContent className="flex-1 p-2 relative min-h-[300px]">
        {isLoading && <ViewerLoadingSkeleton />}
        {!isLoading && !webGLSupported && <WebGLFallback />}
        {!isLoading && webGLSupported && (
          <>
            <div
              className="w-full h-full rounded-lg overflow-hidden bg-gradient-to-b from-slate-900 to-slate-800"
              data-testid="canvas-container"
            >
              <MachineCanvas ref={canvasRef}>
                <MachineModel
                  parts={machineData.parts}
                  selectedPart={selectedPart}
                  onPartClick={handlePartClick}
                />
              </MachineCanvas>
            </div>

            <ViewerControls
              onResetView={handleResetView}
              onZoomIn={handleZoomIn}
              onZoomOut={handleZoomOut}
            />
          </>
        )}
      </CardContent>
    </Card>
  );
}

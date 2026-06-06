import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { DigitalTwinService, type TimelineDataPoint } from '@/services/api/digitalTwinService';

// Interface untuk chart
export interface TrendDataPoint {
  timestamp: string;
  overall_health: number;
  parts: Record<string, number>;
}

const PLAYBACK_INTERVAL = 500;

export function useTimeline(
  productId: string | null,
  days: number = 7,
  interval: string = 'daily'
) {
  const [timeline, setTimeline] = useState<TimelineDataPoint[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  // Playback state
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const playbackRef = useRef<NodeJS.Timeout | null>(null);

  // FETCH DATA
  useEffect(() => {
    if (!productId) {
      setTimeline([]);
      return;
    }

    const fetchTimeline = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await DigitalTwinService.getTimeline(productId, days, interval);
        if (response.status === 'success') {
          const data = response.data.timeline;
          setTimeline(data);
          setCurrentIndex(data.length - 1);
        }
      } catch (err) {
        console.error('Timeline fetch error:', err);
        setError(err instanceof Error ? err : new Error('Failed to fetch timeline'));
      } finally {
        setIsLoading(false);
      }
    };

    fetchTimeline();
  }, [productId, days, interval]);

  useEffect(() => {
    if (isPlaying && timeline.length > 0) {
      playbackRef.current = setInterval(() => {
        setCurrentIndex((prev) => {
          if (prev >= timeline.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, PLAYBACK_INTERVAL);
    }
    return () => {
      if (playbackRef.current) {
        clearInterval(playbackRef.current);
        playbackRef.current = null;
      }
    };
  }, [isPlaying, timeline.length]);

  const togglePlayPause = useCallback(() => {
    if (currentIndex >= timeline.length - 1) {
      setCurrentIndex(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((prev) => !prev);
    }
  }, [currentIndex, timeline.length]);

  const setCurrentIndexSafe = useCallback((index: number) => {
    if (index >= 0 && index < timeline.length) {
      setCurrentIndex(index);
    }
  }, [timeline.length]);

  const currentDataPoint = useMemo(() => {
    if (timeline.length === 0 || currentIndex < 0 || currentIndex >= timeline.length) {
      return null;
    }
    return timeline[currentIndex] ?? null;
  }, [timeline, currentIndex]);

  return {
    timeline,
    currentIndex,
    isPlaying,
    isLoading,
    error,
    setCurrentIndex: setCurrentIndexSafe,
    togglePlayPause,
    currentDataPoint,
  };
}

export function timelineToTrendData(timeline: TimelineDataPoint[]): TrendDataPoint[] {
  return timeline.map((point) => ({
    timestamp: point.timestamp,
    overall_health: point.overall_health,
    parts: point.parts.reduce((acc, part) => {
      acc[part.part_name] = part.health_percentage;
      return acc;
    }, {} as Record<string, number>),
  }));
}
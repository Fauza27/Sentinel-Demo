import * as React from 'react';
import { WifiOff, Wifi } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface OfflineBannerProps {
  isOffline: boolean;
  className?: string;
}

export function OfflineBanner({ isOffline, className }: OfflineBannerProps) {
  const [showReconnected, setShowReconnected] = React.useState(false);
  const wasOfflineRef = React.useRef(isOffline);

  React.useEffect(() => {
    if (wasOfflineRef.current && !isOffline) {
      setShowReconnected(true);
      const timer = setTimeout(() => {
        setShowReconnected(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
    wasOfflineRef.current = isOffline;
  }, [isOffline]);

  if (!isOffline && !showReconnected) {
    return null;
  }

  return (
    <div
      className={cn(
        'flex items-center justify-center gap-2 px-4 py-2',
        'text-sm font-medium transition-colors duration-300',
        isOffline
          ? 'bg-yellow-500/20 text-yellow-500 border-b border-yellow-500/30'
          : 'bg-green-500/20 text-green-500 border-b border-green-500/30',
        className
      )}
      role="status"
      aria-live="polite"
      data-testid="offline-banner"
    >
      {isOffline ? (
        <>
          <WifiOff className="h-4 w-4" aria-hidden="true" />
          <span>You're offline. Messages can't be sent right now.</span>
        </>
      ) : (
        <>
          <Wifi className="h-4 w-4" aria-hidden="true" />
          <span>Back online!</span>
        </>
      )}
    </div>
  );
}

export default OfflineBanner;

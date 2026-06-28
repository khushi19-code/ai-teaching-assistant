/**
 * `useFullscreen` — toggle the browser Fullscreen API for classroom mode.
 */
import { useCallback, useEffect, useState } from 'react';

export function useFullscreen(): {
  isFullscreen: boolean;
  toggleFullscreen: () => void;
} {
  const [isFullscreen, setIsFullscreen] = useState(
    () => typeof document !== 'undefined' && !!document.fullscreenElement,
  );

  useEffect(() => {
    const onChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {
        /* Fullscreen denied — ignore silently. */
      });
    } else {
      document.exitFullscreen?.().catch(() => {
        /* ignore */
      });
    }
  }, []);

  return { isFullscreen, toggleFullscreen };
}

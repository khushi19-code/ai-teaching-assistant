/**
 * Home — the single page that lays out the whole experience: top bar, history
 * sidebar, the active stage (landing / explanation / quiz) and the voice dock.
 *
 * It also wires global keyboard shortcuts and fullscreen.
 */
import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { useFullscreen } from '@/hooks/useFullscreen';
import { useHealth } from '@/hooks/useHealth';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { TopBar } from '@/components/TopBar';
import { Sidebar } from '@/components/Sidebar';
import { ConfigBanner } from '@/components/ConfigBanner';
import { Notifications } from '@/components/Notifications';
import { LandingHero } from '@/components/LandingHero';
import { ExplanationView } from '@/components/ExplanationView';
import { QuizView } from '@/components/QuizView';
import { ControlDock } from '@/components/ControlDock';

function isLargeScreen(): boolean {
  return typeof window !== 'undefined' && window.innerWidth >= 1024;
}

export function Home() {
  const {
    view,
    toggleRecording,
    toggleMute,
    goHome,
    quizNext,
    quizPrev,
    quizReveal,
  } = useApp();
  const { isFullscreen, toggleFullscreen } = useFullscreen();
  const { loading, health, reachable } = useHealth();
  const [sidebarOpen, setSidebarOpen] = useState(isLargeScreen);

  useKeyboardShortcuts({
    onToggleMic: toggleRecording,
    onToggleSound: toggleMute,
    onFullscreen: toggleFullscreen,
    onEscape: () => {
      if (sidebarOpen && !isLargeScreen()) setSidebarOpen(false);
      else goHome();
    },
    onNext: view === 'quiz' ? quizNext : undefined,
    onPrev: view === 'quiz' ? quizPrev : undefined,
    onReveal: view === 'quiz' ? quizReveal : undefined,
  });

  return (
    <div className="flex h-full flex-col bg-slate-50 dark:bg-slate-950">
      <TopBar
        onToggleSidebar={() => setSidebarOpen((open) => !open)}
        sidebarOpen={sidebarOpen}
        isFullscreen={isFullscreen}
        onToggleFullscreen={toggleFullscreen}
      />
      <ConfigBanner
        reachable={reachable}
        configured={health?.configured ?? false}
        loading={loading}
      />

      <div className="flex min-h-0 flex-1">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <main className="flex min-w-0 flex-1 flex-col overflow-y-auto">
          <div className="flex min-h-full flex-1 flex-col">
            <div className="flex-1 py-6">
              {view === 'landing' && <LandingHero />}
              {view === 'explanation' && <ExplanationView />}
              {view === 'quiz' && <QuizView />}
            </div>

            {view !== 'landing' && <ControlDock />}
          </div>
        </main>
      </div>

      <Notifications />
    </div>
  );
}

/**
 * TopBar — app header with branding and the global controls:
 * history toggle, mute, dark mode, fullscreen.
 */
import { useApp } from '@/context/AppContext';
import { useTheme } from '@/context/ThemeContext';
import { IconButton } from '@/components/ui/IconButton';
import {
  ExpandIcon,
  HistoryIcon,
  HomeIcon,
  MoonIcon,
  ShrinkIcon,
  SoundOffIcon,
  SoundOnIcon,
  SunIcon,
} from '@/components/ui/Icons';

interface TopBarProps {
  onToggleSidebar: () => void;
  sidebarOpen: boolean;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

export function TopBar({
  onToggleSidebar,
  sidebarOpen,
  isFullscreen,
  onToggleFullscreen,
}: TopBarProps) {
  const { muted, toggleMute, goHome, view } = useApp();
  const { isDark, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-slate-200/70 bg-white/80 px-4 py-3 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/80 md:px-6">
      <div className="flex items-center gap-3">
        <IconButton
          label={sidebarOpen ? 'Hide history' : 'Show history'}
          onClick={onToggleSidebar}
          active={sidebarOpen}
        >
          <HistoryIcon className="h-6 w-6" />
        </IconButton>

        <button
          type="button"
          onClick={goHome}
          className="flex items-center gap-3 rounded-2xl px-2 py-1 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="Go to home"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-soft">
            <span className="text-xl" aria-hidden>🎓</span>
          </span>
          <span className="hidden flex-col text-left sm:flex">
            <span className="text-lg font-extrabold leading-tight text-slate-800 dark:text-white">
              AI Teaching Assistant
            </span>
            <span className="text-xs font-medium text-slate-400">
              Voice-powered classroom companion
            </span>
          </span>
        </button>
      </div>

      <div className="flex items-center gap-2">
        {view !== 'landing' && (
          <IconButton label="Home" onClick={goHome} className="hidden sm:inline-flex">
            <HomeIcon className="h-6 w-6" />
          </IconButton>
        )}
        <IconButton
          label={muted ? 'Unmute voice' : 'Mute voice'}
          onClick={toggleMute}
          active={!muted}
        >
          {muted ? <SoundOffIcon className="h-6 w-6" /> : <SoundOnIcon className="h-6 w-6" />}
        </IconButton>
        <IconButton
          label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          onClick={toggleTheme}
        >
          {isDark ? <SunIcon className="h-6 w-6" /> : <MoonIcon className="h-6 w-6" />}
        </IconButton>
        <IconButton
          label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          onClick={onToggleFullscreen}
          className="hidden sm:inline-flex"
        >
          {isFullscreen ? <ShrinkIcon className="h-6 w-6" /> : <ExpandIcon className="h-6 w-6" />}
        </IconButton>
      </div>
    </header>
  );
}

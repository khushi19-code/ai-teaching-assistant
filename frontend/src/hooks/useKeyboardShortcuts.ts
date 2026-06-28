/**
 * `useKeyboardShortcuts` — register global keyboard shortcuts.
 *
 * Ignores keystrokes while the user is typing in an input/textarea so the
 * shortcuts never fight with text entry.
 */
import { useEffect } from 'react';

export interface ShortcutHandlers {
  /** Space / M — toggle microphone. */
  onToggleMic?: () => void;
  /** Esc — go home / close overlays. */
  onEscape?: () => void;
  /** ArrowRight — next (quiz). */
  onNext?: () => void;
  /** ArrowLeft — previous (quiz). */
  onPrev?: () => void;
  /** R — reveal answer / replay. */
  onReveal?: () => void;
  /** S — toggle mute (sound). */
  onToggleSound?: () => void;
  /** F — toggle fullscreen. */
  onFullscreen?: () => void;
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  return tag === 'input' || tag === 'textarea' || target.isContentEditable;
}

export function useKeyboardShortcuts(handlers: ShortcutHandlers): void {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target)) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      switch (event.key) {
        case ' ':
        case 'm':
        case 'M':
          if (handlers.onToggleMic) {
            event.preventDefault();
            handlers.onToggleMic();
          }
          break;
        case 'Escape':
          handlers.onEscape?.();
          break;
        case 'ArrowRight':
          if (handlers.onNext) {
            event.preventDefault();
            handlers.onNext();
          }
          break;
        case 'ArrowLeft':
          if (handlers.onPrev) {
            event.preventDefault();
            handlers.onPrev();
          }
          break;
        case 'r':
        case 'R':
          handlers.onReveal?.();
          break;
        case 's':
        case 'S':
          handlers.onToggleSound?.();
          break;
        case 'f':
        case 'F':
          handlers.onFullscreen?.();
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlers]);
}

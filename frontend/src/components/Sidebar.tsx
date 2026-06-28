/**
 * Sidebar — session history of previous explanations and quizzes.
 * Click an item to reopen it; clear all with one tap. Slides in as an overlay
 * on mobile and docks on large screens.
 */
import { useApp } from '@/context/AppContext';
import {
  BookIcon,
  CloseIcon,
  QuizIcon,
  SparklesIcon,
  TrashIcon,
} from '@/components/ui/Icons';
import { timeAgo } from '@/utils/format';
import type { HistoryItem } from '@/types';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const { history, activeHistoryId, openHistoryItem, clearHistory } = useApp();

  return (
    <>
      {/* Mobile scrim */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-80 max-w-[85vw] flex-col border-r border-slate-200 bg-white transition-transform duration-300 dark:border-slate-800 dark:bg-slate-900
                    lg:static lg:z-auto lg:translate-x-0 lg:transition-[width,margin]
                    ${open ? 'translate-x-0' : '-translate-x-full lg:w-0 lg:overflow-hidden lg:border-r-0'}`}
        aria-label="History"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-800 dark:text-white">
            <SparklesIcon className="h-5 w-5 text-brand-500" />
            History
          </h2>
          <div className="flex items-center gap-1">
            {history.length > 0 && (
              <button
                type="button"
                onClick={clearHistory}
                aria-label="Clear history"
                title="Clear history"
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-red-500 dark:hover:bg-slate-800"
              >
                <TrashIcon className="h-5 w-5" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close history"
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
            >
              <CloseIcon className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="no-scrollbar flex-1 overflow-y-auto p-3">
          {history.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center px-6 text-center text-slate-400">
              <span className="mb-3 text-4xl" aria-hidden>📚</span>
              <p className="text-sm">
                Your explanations and quizzes will appear here. Tap the mic to begin!
              </p>
            </div>
          ) : (
            <ul className="space-y-2">
              {history.map((item) => (
                <HistoryRow
                  key={item.id}
                  item={item}
                  active={item.id === activeHistoryId}
                  onClick={() => {
                    openHistoryItem(item.id);
                    if (window.innerWidth < 1024) onClose();
                  }}
                />
              ))}
            </ul>
          )}
        </div>

        <div className="border-t border-slate-200 px-4 py-3 text-center text-xs text-slate-400 dark:border-slate-800">
          {history.length} saved {history.length === 1 ? 'item' : 'items'}
        </div>
      </aside>
    </>
  );
}

function HistoryRow({
  item,
  active,
  onClick,
}: {
  item: HistoryItem;
  active: boolean;
  onClick: () => void;
}) {
  const isQuiz = item.kind === 'quiz';
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className={`flex w-full items-start gap-3 rounded-2xl p-3 text-left transition-colors
                    ${
                      active
                        ? 'bg-brand-50 ring-2 ring-brand-300 dark:bg-slate-800'
                        : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
      >
        <span
          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
            isQuiz
              ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300'
              : 'bg-brand-100 text-brand-600 dark:bg-brand-900/40 dark:text-brand-300'
          }`}
        >
          {isQuiz ? <QuizIcon className="h-5 w-5" /> : <BookIcon className="h-5 w-5" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold text-slate-800 dark:text-slate-100">
            {item.title}
          </span>
          <span className="block truncate text-xs text-slate-400">{item.transcript}</span>
          <span className="mt-0.5 block text-[11px] font-medium uppercase tracking-wide text-slate-400">
            {isQuiz ? 'Quiz' : 'Explanation'} · {timeAgo(item.createdAt)}
          </span>
        </span>
      </button>
    </li>
  );
}

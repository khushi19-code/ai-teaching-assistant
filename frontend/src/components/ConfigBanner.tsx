/**
 * ConfigBanner — a clear, non-blocking warning shown when the backend is
 * unreachable or the OpenAI key is not configured, so the teacher understands
 * why voice commands fail.
 */
interface ConfigBannerProps {
  reachable: boolean;
  configured: boolean;
  loading: boolean;
}

export function ConfigBanner({ reachable, configured, loading }: ConfigBannerProps) {
  if (loading) return null;
  if (reachable && configured) return null;

  const message = !reachable
    ? 'Cannot reach the backend server. Start it with "uvicorn main:app --reload" in the backend folder.'
    : 'Backend is running but no AI key is set. Get a FREE key at console.groq.com, put it in OPENAI_API_KEY (backend/.env) and restart. Voice (edge-tts) already works without a key.';

  return (
    <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-sm font-medium text-amber-800 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-200">
      ⚠️ {message}
    </div>
  );
}

/**
 * App — composes the global providers around the single Home page.
 */
import { ThemeProvider } from '@/context/ThemeContext';
import { AppProvider } from '@/context/AppContext';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { Home } from '@/pages/Home';

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AppProvider>
          <Home />
        </AppProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

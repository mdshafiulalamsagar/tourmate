import { useEffect } from 'react';

import { AppRouter } from '@/app/router';
import { SignInScreen } from '@/features/auth/components/SignInScreen';
import { useAuthListener } from '@/features/auth/hooks/useAuthListener';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { useThemeStore } from '@/shared/stores/themeStore';

// Root application component.
// Synchronizes Firebase auth state and applies the selected theme
// to the document root before rendering routes.
function App() {
  useAuthListener();

  const user = useAuthStore((state) => state.user);
  const initialized = useAuthStore((state) => state.initialized);
  const themeMode = useThemeStore((state) => state.mode);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', themeMode === 'dark');
  }, [themeMode]);

  if (!initialized) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-surface-light dark:bg-surface-dark">
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          Loading...
        </p>
      </main>
    );
  }

  if (!user) {
    return <SignInScreen />;
  }

  return <AppRouter />;
}

export default App;
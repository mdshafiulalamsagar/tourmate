import { useThemeStore } from '@/shared/stores/themeStore';

/**
 * Toggles the application between light and dark themes.
 */
export function ThemeToggle() {
  const mode = useThemeStore((state) => state.mode);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="rounded-sm border border-neutral-300 px-3 py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
    >
      {mode === 'dark' ? 'Switch to light' : 'Switch to dark'}
    </button>
  );
}
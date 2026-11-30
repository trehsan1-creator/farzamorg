import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { CurrencyUnit, RouteId, TextDirection, ThemeMode, UserRole } from '@/types/erp';
import { ALL_NAV_ITEMS } from '@/config/navigation';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'warning' | 'danger' | 'info';
}

interface AppContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  dir: TextDirection;
  toggleDir: () => void;
  currency: CurrencyUnit;
  toggleCurrency: () => void;
  role: UserRole;
  setRole: (role: UserRole) => void;
  branchId: string;
  setBranchId: (id: string) => void;
  route: RouteId;
  navigate: (route: RouteId) => void;
  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  liveAnnouncement: string;
  announce: (msg: string) => void;
  commandOpen: boolean;
  setCommandOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function safeStorageGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeStorageSet(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

function parseHashRoute(): RouteId {
  const hash = window.location.hash.replace(/^#\/?/, '').trim() as RouteId;
  return ALL_NAV_ITEMS.some((i) => i.id === hash) ? hash : 'dashboard';
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = safeStorageGet('farzam_theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  const [dir, setDir] = useState<TextDirection>(() => {
    const saved = safeStorageGet('farzam_dir');
    return saved === 'ltr' ? 'ltr' : 'rtl';
  });

  const [currency, setCurrency] = useState<CurrencyUnit>(() => {
    const saved = safeStorageGet('farzam_currency');
    return saved === 'IRT' ? 'IRT' : 'IRR';
  });

  const [role, setRoleState] = useState<UserRole>('CFO');
  const [branchId, setBranchId] = useState<string>('all');
  const [route, setRoute] = useState<RouteId>(() => parseHashRoute());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [liveAnnouncement, setLiveAnnouncement] = useState<string>('');
  const [commandOpen, setCommandOpen] = useState<boolean>(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
    safeStorageSet('farzam_theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('dir', dir);
    document.documentElement.setAttribute('lang', dir === 'rtl' ? 'fa' : 'en');
    safeStorageSet('farzam_dir', dir);
  }, [dir]);

  useEffect(() => {
    safeStorageSet('farzam_currency', currency);
  }, [currency]);

  useEffect(() => {
    const onHash = () => setRoute(parseHashRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const announce = useCallback((msg: string) => {
    setLiveAnnouncement('');
    window.requestAnimationFrame(() => setLiveAnnouncement(msg));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      announce(`${toast.title}${toast.description ? ` — ${toast.description}` : ''}`);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    [announce]
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const navigate = useCallback((next: RouteId) => {
    window.location.hash = `#/${next}`;
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      announce(next === 'dark' ? 'حالت تاریک فعال شد' : 'حالت روشن فعال شد');
      return next;
    });
  }, [announce]);

  const toggleDir = useCallback(() => {
    setDir((prev) => {
      const next = prev === 'rtl' ? 'ltr' : 'rtl';
      announce(next === 'rtl' ? 'چیدمان راست‌به‌چپ فعال شد' : 'LTR layout enabled');
      return next;
    });
  }, [announce]);

  const toggleCurrency = useCallback(() => {
    setCurrency((prev) => {
      const next = prev === 'IRR' ? 'IRT' : 'IRR';
      announce(next === 'IRT' ? 'واحد نمایش به تومان تغییر یافت' : 'واحد نمایش به ریال تغییر یافت');
      return next;
    });
  }, [announce]);

  const setRole = useCallback(
    (nextRole: UserRole) => {
      setRoleState(nextRole);
      const allowed = ALL_NAV_ITEMS.find((i) => i.id === route)?.roles.includes(nextRole);
      if (!allowed) navigate('dashboard');
      announce(`نقش کاربری به ${nextRole} تغییر یافت`);
    },
    [navigate, route, announce]
  );

  // Global Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        dir,
        toggleDir,
        currency,
        toggleCurrency,
        role,
        setRole,
        branchId,
        setBranchId,
        route,
        navigate,
        toasts,
        pushToast,
        dismissToast,
        liveAnnouncement,
        announce,
        commandOpen,
        setCommandOpen,
      }}
    >
      {children}
      {/* Global ARIA Live Region for Screen Readers */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

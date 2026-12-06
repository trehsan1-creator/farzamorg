import React, { useState } from 'react';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setError(null);
    const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (signInError) setError('ایمیل یا رمز عبور صحیح نیست، یا کاربر هنوز فعال نشده است.');
    setBusy(false);
  };

  return (
    <main className="min-h-dvh bg-[var(--surface-canvas)] px-4 py-10 flex items-center justify-center" dir="rtl">
      <section className="w-full max-w-md rounded-2xl border border-[var(--border-default)] bg-[var(--surface-base)] p-6 sm:p-8 shadow-[var(--shadow-md)]">
        <div className="mb-8 flex items-center gap-3">
          <div className="grid size-12 place-items-center rounded-xl bg-[var(--accent-cta-bg)] text-white">
            <Icon name="shield" size={24} />
          </div>
          <div>
            <p className="text-xs font-bold text-[var(--text-accent)]">FARZAM ERP</p>
            <h1 className="mt-1 text-xl font-extrabold text-[var(--text-strong)]">ورود به پنل</h1>
          </div>
        </div>
        <p className="mb-6 text-sm leading-6 text-[var(--text-muted)]">برای مشاهدهٔ داده‌های شرکت، با حساب کاربری فعال وارد شوید.</p>
        {!isSupabaseConfigured && (
          <div className="mb-4 rounded-lg border border-[var(--state-warning)]/30 bg-[var(--state-warning-bg)] p-3 text-xs text-[var(--text-strong)]">
            اتصال پایگاه‌داده در این محیط تنظیم نشده است؛ حالت نمایشی بدون ورود فعال می‌ماند.
          </div>
        )}
        <form className="space-y-4" onSubmit={submit}>
          <label className="block text-sm font-semibold text-[var(--text-strong)]">
            ایمیل
            <input
              required
              type="email"
              dir="ltr"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-lg border border-[var(--border-default)] bg-[var(--surface-canvas)] px-3 outline-none focus:border-[var(--text-accent)] focus:ring-2 focus:ring-[var(--text-accent)]/20"
            />
          </label>
          <label className="block text-sm font-semibold text-[var(--text-strong)]">
            رمز عبور
            <input
              required
              type="password"
              dir="ltr"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-lg border border-[var(--border-default)] bg-[var(--surface-canvas)] px-3 outline-none focus:border-[var(--text-accent)] focus:ring-2 focus:ring-[var(--text-accent)]/20"
            />
          </label>
          {error && <p className="rounded-lg bg-[var(--state-danger-bg)] p-3 text-xs font-semibold text-[var(--state-danger)]">{error}</p>}
          <Button type="submit" variant="primary" className="w-full justify-center" disabled={busy || !isSupabaseConfigured}>
            {busy ? 'در حال ورود…' : 'ورود امن'}
          </Button>
        </form>
        <p className="mt-6 text-center text-[11px] text-[var(--text-muted)]">داده‌های مالی فقط پس از احراز هویت و بررسی دسترسی نمایش داده می‌شوند.</p>
      </section>
    </main>
  );
};

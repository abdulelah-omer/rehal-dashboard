import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { homeFor } from '@/router';
import { useForm, rules } from '@/hooks/useForm';
import { FormField } from '@/components/FormField';
import { Spinner } from '@/components/Spinner';
import { t } from '@/lib/i18n';
import lockup from '@/assets/rehal-lockup-transparent.png';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const form = useForm({ email: '' }, (v) => ({
    email: rules.required(v.email) ?? rules.email(v.email),
  }));

  const submit = form.handleSubmit(async ({ email }) => {
    try {
      const user = await login(email);
      navigate(homeFor(user.role), { replace: true });
    } catch (err) {
      form.setErrors({ email: err instanceof Error ? err.message : 'Sign-in failed' });
    }
  });

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-primary-800 via-primary to-accent-800 px-4">
      <img src={lockup} alt="Rehal Air Cargo" className="h-10 brightness-0 invert" />
      <div className="mt-2 text-xs text-white/55">Caravans of the past, cargo of today</div>
      <form onSubmit={submit} className="mt-7 w-[330px] rounded-2xl bg-white p-6 shadow-pop">
        <div className="text-[15px] font-semibold">{t('login.title')}</div>
        <div className="mt-0.5 text-[11px] text-mist-400">{t('login.subtitle')}</div>
        <div className="mt-4">
          <FormField label="Work email" error={form.errors.email} hint="Demo: ops@rehal.sa · sal-ruh@rehal.sa · logistics@moh.gov.sa">
            <input
              type="text"
              value={form.values.email}
              onChange={(e) => form.setValue('email', e.target.value)}
              placeholder="user@rehal.sa"
              className="w-full rounded-lg border border-mist-200 px-3 py-2 text-[13px] outline-none focus:border-accent focus:ring-3 focus:ring-accent/15"
            />
          </FormField>
        </div>
        <button
          type="submit"
          disabled={form.submitting}
          className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border-0 bg-primary py-2.5 text-[13px] font-semibold text-white hover:bg-primary-800 disabled:opacity-60"
        >
          {form.submitting ? <Spinner size={16} /> : null}
          {t('login.cta')}
        </button>
      </form>
    </div>
  );
}

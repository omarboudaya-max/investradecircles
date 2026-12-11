import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from '@/lib/i18n/useTranslation';

/**
 * Agreement to the terms of use and privacy policy before an account is created.
 * action="checkbox": an explicit box for the email sign-up form.
 * action="google":   the line shown under "Continue with Google".
 */
export default function LegalConsent({ action = 'google', checked = false, onChange }) {
  const t = useTranslation();
  const l = t.legal || {};
  const terms = <Link to="/terms" target="_blank" className="font-medium text-primary underline-offset-2 hover:underline">{l.terms || 'Terms of use'}</Link>;
  const privacy = <Link to="/privacy" target="_blank" className="font-medium text-primary underline-offset-2 hover:underline">{l.privacy || 'Privacy policy'}</Link>;

  if (action === 'checkbox') {
    return (
      <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-muted-foreground">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange?.(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 accent-[hsl(var(--primary))]"
          required
        />
        <span>{l.iAccept || 'I am at least 18 and I accept the'} {terms} {l.and || 'and the'} {privacy}.</span>
      </label>
    );
  }

  return (
    <p className="text-center text-[11px] leading-relaxed text-muted-foreground">
      {l.byContinuing || 'By continuing, you confirm you are at least 18 and accept the'} {terms} {l.and || 'and the'} {privacy}.
    </p>
  );
}

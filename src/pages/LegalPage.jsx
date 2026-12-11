import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/AuthContext';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { LEGAL, legalFor } from '@/content/legal';
import DeleteAccountDialog from '@/components/account/DeleteAccountDialog';

const LINKS = [['privacy', '/privacy'], ['terms', '/terms'], ['deletion', '/account-deletion']];

/** Privacy policy, terms of use and account-deletion page (one component, three documents). */
export default function LegalPage({ doc }) {
  const { language } = useLanguage();
  const { user } = useAuth();
  const [lang, setLang] = useState(language === 'en' ? 'en' : 'fr');
  const [deleteOpen, setDeleteOpen] = useState(false);
  const content = LEGAL[lang] || legalFor(language);
  const page = content[doc];

  return (
    <div className="mx-auto max-w-3xl py-6">
      <Helmet>
        <title>{`${page.title} — Investraders`}</title>
        <meta name="description" content={page.intro} />
      </Helmet>

      <nav className="mb-6 flex flex-wrap items-center gap-2 text-xs" aria-label="Legal">
        {LINKS.map(([key, href]) => (
          <Link
            key={key}
            to={href}
            className={`rounded-full border px-3 py-1 font-medium transition-colors ${key === doc ? 'border-primary bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground'}`}
          >
            {content.common[key]}
          </Link>
        ))}
        <span className="ml-auto flex gap-1 rounded-full bg-muted p-0.5">
          {['fr', 'en'].map((code) => (
            <button
              key={code}
              onClick={() => setLang(code)}
              className={`rounded-full px-2.5 py-0.5 font-semibold uppercase ${lang === code ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'}`}
              aria-pressed={lang === code}
            >
              {code}
            </button>
          ))}
        </span>
      </nav>

      <article className="rounded-2xl border bg-card p-5 sm:p-8" lang={lang}>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{page.title}</h1>
        <p className="mt-1 text-xs text-muted-foreground">{page.updated}</p>
        <p className="mt-4 text-sm leading-relaxed text-foreground/90">{page.intro}</p>

        {doc === 'deletion' && (
          <div className="mt-5 rounded-xl border border-destructive/30 bg-destructive/5 p-4">
            {user ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-foreground">
                  {lang === 'en' ? `Signed in as ${user.email}.` : `Connecté en tant que ${user.email}.`}
                </p>
                <Button variant="destructive" className="gap-1.5" onClick={() => setDeleteOpen(true)}>
                  <Trash2 className="h-4 w-4" /> {lang === 'en' ? 'Delete my account' : 'Supprimer mon compte'}
                </Button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-foreground">
                  {lang === 'en' ? 'Sign in to delete your account from this page.' : 'Connectez-vous pour supprimer votre compte depuis cette page.'}
                </p>
                <Button asChild variant="outline"><Link to="/login?next=/account-deletion">{lang === 'en' ? 'Sign in' : 'Se connecter'}</Link></Button>
              </div>
            )}
          </div>
        )}

        <div className="mt-6 space-y-6">
          {page.sections.map((section) => (
            <section key={section.h}>
              <h2 className="mb-2 text-base font-semibold text-foreground">{section.h}</h2>
              {section.list && (
                <ul className="mb-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-foreground/90">
                  {section.list.map((item) => <li key={item}>{item}</li>)}
                </ul>
              )}
              {(section.p || []).map((para) => <p key={para} className="mb-2 text-sm leading-relaxed text-foreground/90">{para}</p>)}
            </section>
          ))}
        </div>

        <p className="mt-8 border-t pt-4 text-sm text-muted-foreground">
          {content.common.contact} : <a href="mailto:contact@investraders.net" className="font-medium text-primary hover:underline">contact@investraders.net</a>
        </p>
      </article>

      {user && <DeleteAccountDialog open={deleteOpen} onClose={() => setDeleteOpen(false)} />}
    </div>
  );
}

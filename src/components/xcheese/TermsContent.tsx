import { XCHEESE_TERMS_DATE, XCHEESE_TERMS_SECTIONS, XCHEESE_TERMS_VERSION } from '@/lib/xcheeseTerms';

export function TermsContent() {
  return <article className="space-y-6 text-sm leading-relaxed text-muted-foreground">
    <p className="font-mono text-xs">Version {XCHEESE_TERMS_VERSION} · Published {XCHEESE_TERMS_DATE}</p>
    <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 text-foreground">
      <p className="font-semibold text-primary">Experimental. Unaudited. You may lose all tokens.</p>
      <p className="mt-2">Compensation is never guaranteed. Any protocol funds are strictly limited, entirely discretionary, and may not cover losses. Liability limitations do not override rights that cannot lawfully be excluded. Acceptance is not wallet approval.</p>
    </div>
    {XCHEESE_TERMS_SECTIONS.map(section => <section key={section.title} className="space-y-2">
      <h2 className="font-semibold text-foreground">{section.title}</h2>
      {section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
    </section>)}
  </article>;
}
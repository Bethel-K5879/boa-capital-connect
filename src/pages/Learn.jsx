import React from 'react';
import PageHeader from '@/components/layout/PageHeader';
import EmptyState from '@/components/layout/EmptyState';
import { Card, CardContent } from '@/components/ui/card';
import { LEARNING_DOCS } from '@/data/learningDocs';
import { BookOpen, FileText, ExternalLink } from 'lucide-react';

/** « Apprendre » : documents pour comprendre la BRVM, les actions et investir par soi-même. */
export default function Learn() {
  const groups = LEARNING_DOCS.reduce((acc, d) => {
    const k = d.category || "Documents";
    (acc[k] = acc[k] || []).push(d);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <PageHeader
        title="Apprendre"
        subtitle="Comprendre la Bourse, la BRVM et les actions pour investir par vous-même, à votre rythme"
      />

      {LEARNING_DOCS.length === 0 ? (
        <Card>
          <CardContent className="p-0">
            <EmptyState
              icon={BookOpen}
              title="Les premiers documents arrivent bientôt."
              hint="Guides et supports pour découvrir la BRVM, même sans aucune expérience."
            />
          </CardContent>
        </Card>
      ) : (
        Object.entries(groups).map(([cat, docs]) => (
          <section key={cat} className="space-y-3">
            <h2 className="label-xs">{cat}</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {docs.map((d) => (
                <a key={d.file} href={d.file} target="_blank" rel="noopener noreferrer" className="block">
                  <Card className="h-full transition-colors hover:bg-muted/40">
                    <CardContent className="flex items-start gap-3 p-4">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-blue-soft text-brand-blue">
                        <FileText className="h-5 w-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-foreground">{d.title}</span>
                        {d.description && <span className="mt-0.5 block text-xs text-muted-foreground">{d.description}</span>}
                        {d.type && <span className="mt-2 inline-block rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">{d.type}</span>}
                      </span>
                      <ExternalLink className="mt-1 h-4 w-4 shrink-0 text-muted-foreground" />
                    </CardContent>
                  </Card>
                </a>
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}

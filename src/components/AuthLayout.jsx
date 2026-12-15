import React from "react";
import Logo from "@/components/brand/Logo";
import AuthPresentation from "@/components/AuthPresentation";

export default function AuthLayout({ icon: Icon, title, subtitle, footer, children }) {
  return (
    <div className="min-h-[100dvh] grid lg:grid-cols-2 bg-background">
      <aside className="hidden bg-brand-blue-deep lg:block">
        <AuthPresentation />
      </aside>
      <main className="flex items-center justify-center px-4 py-10 safe-area-top">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex justify-center mb-6">
            <div className="dark:rounded-lg dark:bg-logo-surface dark:px-2 dark:py-1"><Logo variant="connect" size="md" /></div>
          </div>
          <div className="text-center mb-8">
            <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-blue-soft">
              <Icon className="h-7 w-7 text-brand-blue" aria-hidden="true" />
            </div>
            <h1 className="font-display text-3xl font-medium tracking-tight text-foreground">{title}</h1>
            {subtitle && <p className="text-muted-foreground mt-2">{subtitle}</p>}
          </div>
          <div className="bg-card rounded-2xl shadow-sm border border-border p-6 sm:p-8">
            {children}
          </div>
          {footer && (
            <p className="text-center text-sm text-muted-foreground mt-6">{footer}</p>
          )}
        </div>
      </main>
    </div>
  );
}
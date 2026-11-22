import React from "react";
import Logo from "@/components/brand/Logo";
import AuthPresentation from "@/components/AuthPresentation";

export default function AuthLayout({ icon: Icon, title, subtitle, footer, children }) {
  return (
    <div className="min-h-[100dvh] grid lg:grid-cols-2 bg-background">
      <aside className="hidden lg:block brand-gradient">
        <AuthPresentation />
      </aside>
      <main className="flex items-center justify-center px-4 py-10 safe-area-top">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex justify-center mb-6">
            <Logo variant="connect" size="md" />
          </div>
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary mb-4">
              <Icon className="w-7 h-7 text-primary-foreground" aria-hidden="true" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">{title}</h1>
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
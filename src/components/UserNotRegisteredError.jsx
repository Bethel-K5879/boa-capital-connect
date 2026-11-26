import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle } from 'lucide-react';

export default function UserNotRegisteredError() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <div className="w-full max-w-md">
        <Card>
          <CardHeader className="items-center text-center">
            <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-soft">
              <AlertCircle className="h-6 w-6 text-orange" />
            </div>
            <CardTitle className="font-display text-2xl font-medium">Accès restreint</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5 text-center">
            <p className="text-sm text-muted-foreground">
              Votre compte n'est pas encore autorisé à accéder à cette application.
              Contactez votre administrateur ou demandez un accès.
            </p>
            <Button asChild variant="outline" className="w-full">
              <a href="/">Retour à l'accueil</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
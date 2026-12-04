'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Flame, Lock, Mail } from 'lucide-react';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const configured = isSupabaseConfigured();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    const supabase = createClient();
    if (!supabase) {
      setError(
        'Configurá NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY en .env.local.'
      );
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        const { error: err } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (err) throw err;
        router.push('/');
        router.refresh();
      } else {
        const { error: err } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        if (err) throw err;
        setMessage(
          'Cuenta creada. Revisá tu casilla de correo para confirmar el acceso o iniciá sesión.'
        );
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'No se pudo completar la autenticación.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md space-y-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Volver al Dashboard
        </Link>

        <Card>
          <CardHeader className="text-center">
            <div className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <Flame className="h-6 w-6" />
            </div>
            <CardTitle className="text-xl">
              {mode === 'login' ? 'Ingresar a Acorpo' : 'Crear cuenta en Acorpo'}
            </CardTitle>
            <CardDescription>
              Sincronizá tu perfil biométrico, comidas y entrenamientos de forma
              segura con Supabase RLS.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {!configured && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                Supabase aún no está configurado en <code>.env.local</code>. Podés
                usar la aplicación completa en Modo Local desde el Dashboard.
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="space-y-1">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    className="pl-9"
                    placeholder="tu@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label htmlFor="password">Contraseña</Label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    className="pl-9"
                    placeholder="Mínimo 6 caracteres"
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              {error && (
                <p className="rounded-md bg-rose-50 p-2.5 text-xs text-rose-700">
                  {error}
                </p>
              )}
              {message && (
                <p className="rounded-md bg-emerald-50 p-2.5 text-xs text-emerald-700">
                  {message}
                </p>
              )}

              <Button type="submit" className="w-full" disabled={loading || !configured}>
                {loading
                  ? 'Procesando...'
                  : mode === 'login'
                    ? 'Iniciar sesión'
                    : 'Registrarme'}
              </Button>
            </form>

            <div className="text-center text-xs text-muted-foreground">
              {mode === 'login' ? (
                <button
                  type="button"
                  onClick={() => setMode('signup')}
                  className="font-medium text-emerald-700 hover:underline"
                >
                  ¿No tenés cuenta? Registrate acá
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className="font-medium text-emerald-700 hover:underline"
                >
                  ¿Ya tenés cuenta? Iniciá sesión
                </button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

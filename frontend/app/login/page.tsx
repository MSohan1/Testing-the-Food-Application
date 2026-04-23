'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { AuthShell } from '@/components/auth/AuthShell';
import { Button } from '@/components/ui/Button';
import { loginSchema, type LoginInput } from '@/lib/validators';
import { authApi, tokenStorage } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const redirect = params.get('redirect') || '/';
  const setUser = useAuthStore((s) => s.setUser);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  const login = useMutation({
    mutationFn: ({ email, password }: LoginInput) => authApi.login(email, password),
    onSuccess: (res) => {
      tokenStorage.set(res.access_token, res.refresh_token);
      setUser(res.user);
      toast.success(`Welcome back, ${res.user.name.split(' ')[0]}`);
      router.push(res.user.role === 'admin' ? '/admin/dashboard' : redirect);
    },
    onError: (err: Error) => toast.error(err.message || 'Login failed'),
  });

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to continue shopping"
      footer={
        <>
          New to PropStudio?{' '}
          <Link
            href={`/register${params.get('redirect') ? `?redirect=${redirect}` : ''}`}
            className="font-semibold text-neutral-900 hover:underline"
          >
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit((d) => login.mutate(d))} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium">Email</label>
          <input
            type="email"
            {...register('email')}
            className="w-full rounded-md border border-neutral-300 px-3 py-2.5 text-sm focus:border-neutral-900 focus:outline-none"
            placeholder="you@studio.in"
            autoComplete="email"
          />
          {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>}
        </div>
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label className="text-sm font-medium">Password</label>
            <Link href="#" className="text-xs text-neutral-600 hover:underline">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              {...register('password')}
              className="w-full rounded-md border border-neutral-300 px-3 py-2.5 pr-10 text-sm focus:border-neutral-900 focus:outline-none"
              autoComplete="current-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-900"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p>}
        </div>
        <Button type="submit" size="lg" className="w-full gap-2" disabled={login.isPending}>
          {login.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Sign in
        </Button>
      </form>

      <div className="mt-6 rounded-md bg-neutral-100 p-3 text-xs text-neutral-700">
        <p className="font-semibold">Demo admin account</p>
        <p>Email: admin@propstudio.in</p>
        <p>Register a new account to test as a customer.</p>
      </div>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-neutral-400" /></div>}>
      <LoginForm />
    </Suspense>
  );
}

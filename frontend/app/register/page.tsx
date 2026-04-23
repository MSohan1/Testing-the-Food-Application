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
import { registerSchema, type RegisterInput } from '@/lib/validators';
import { authApi, tokenStorage } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const redirect = params.get('redirect') || '/';
  const setUser = useAuthStore((s) => s.setUser);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({ resolver: zodResolver(registerSchema) });

  const signup = useMutation({
    mutationFn: async (data: RegisterInput) => {
      // 1. Register
      await authApi.register(data);
      // 2. Auto-login to get tokens
      const loginRes = await authApi.login(data.email, data.password);
      return loginRes;
    },
    onSuccess: (res) => {
      tokenStorage.set(res.access_token, res.refresh_token);
      setUser(res.user);
      toast.success('Account created! Welcome to PropStudio.');
      router.push(redirect);
    },
    onError: (err: Error) => toast.error(err.message || 'Registration failed'),
  });

  return (
    <AuthShell
      title="Create your account"
      subtitle="Join 500+ studios using PropStudio"
      footer={
        <>
          Already have an account?{' '}
          <Link
            href={`/login${params.get('redirect') ? `?redirect=${redirect}` : ''}`}
            className="font-semibold text-neutral-900 hover:underline"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit((d) => signup.mutate(d))} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium">Full name</label>
          <input
            {...register('name')}
            className="w-full rounded-md border border-neutral-300 px-3 py-2.5 text-sm focus:border-neutral-900 focus:outline-none"
            placeholder="Priya Sharma"
            autoComplete="name"
          />
          {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>}
        </div>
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
          <label className="mb-1 block text-sm font-medium">Phone (10-digit)</label>
          <input
            {...register('phone')}
            maxLength={10}
            className="w-full rounded-md border border-neutral-300 px-3 py-2.5 text-sm focus:border-neutral-900 focus:outline-none"
            placeholder="9999999999"
            autoComplete="tel"
          />
          {errors.phone && <p className="mt-1 text-xs text-rose-600">{errors.phone.message}</p>}
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Password</label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              {...register('password')}
              className="w-full rounded-md border border-neutral-300 px-3 py-2.5 pr-10 text-sm focus:border-neutral-900 focus:outline-none"
              autoComplete="new-password"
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
          <p className="mt-1 text-xs text-neutral-500">
            Min 8 characters, one uppercase letter, one number
          </p>
        </div>
        <Button type="submit" size="lg" className="w-full gap-2" disabled={signup.isPending}>
          {signup.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Create account
        </Button>
        <p className="text-center text-xs text-neutral-500">
          By creating an account you agree to our Terms and Privacy Policy.
        </p>
      </form>
    </AuthShell>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-neutral-400" /></div>}>
      <RegisterForm />
    </Suspense>
  );
}

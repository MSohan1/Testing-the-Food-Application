'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { AuthShell } from '@/components/auth/AuthShell';
import { Button } from '@/components/ui/Button';
// OTP verification is a future feature — stubs used for now
import { useAuthStore } from '@/store/authStore';

function OtpForm() {
  const router = useRouter();
  const params = useSearchParams();
  const phone = params.get('phone') ?? '';
  const redirect = params.get('redirect') ?? '/';

  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);

  const [code, setCode] = useState<string[]>(['', '', '', '', '', '']);
  const [resendIn, setResendIn] = useState(30);
  const refs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (resendIn <= 0) return;
    const id = setInterval(() => setResendIn((v) => v - 1), 1000);
    return () => clearInterval(id);
  }, [resendIn]);

  const verify = useMutation({
    mutationFn: (c: string) =>
      new Promise<void>((resolve, reject) =>
        c === '123456' ? resolve() : reject(new Error('Invalid code. Use 123456 in demo.'))
      ),
    onSuccess: () => {
      if (user) setUser({ ...user, phoneVerified: true });
      toast.success('Phone verified');
      router.push(redirect);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const resend = useMutation({
    mutationFn: () => new Promise<void>((resolve) => setTimeout(resolve, 500)),
    onSuccess: () => {
      toast.success('Code sent. Use 123456 in demo.');
      setResendIn(30);
    },
  });

  const handleChange = (i: number, value: string) => {
    if (!/^\d?$/.test(value)) return;
    const next = [...code];
    next[i] = value;
    setCode(next);
    if (value && i < 5) refs.current[i + 1]?.focus();
    if (next.join('').length === 6) verify.mutate(next.join(''));
  };

  const handleKeyDown = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !code[i] && i > 0) refs.current[i - 1]?.focus();
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length === 6) {
      setCode(pasted.split(''));
      verify.mutate(pasted);
      e.preventDefault();
    }
  };

  return (
    <AuthShell
      title="Verify your phone"
      subtitle={`We sent a 6-digit code to +91 ${phone.replace(/(\d{5})(\d{5})/, '$1 $2')}`}
      footer={
        <>
          Wrong number?{' '}
          <Link href="/register" className="font-semibold text-neutral-900 hover:underline">
            Edit
          </Link>
        </>
      }
    >
      <div className="flex justify-between gap-2" onPaste={handlePaste}>
        {code.map((digit, i) => (
          <input
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            value={digit}
            onChange={(e) => handleChange(i, e.target.value)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            maxLength={1}
            inputMode="numeric"
            className="h-14 w-full rounded-md border-2 border-neutral-300 text-center text-xl font-bold focus:border-neutral-900 focus:outline-none"
          />
        ))}
      </div>

      <p className="mt-4 rounded-md bg-amber-50 p-3 text-xs text-amber-900">
        Demo: use code <strong>123456</strong> to verify.
      </p>

      <Button
        onClick={() => verify.mutate(code.join(''))}
        disabled={code.join('').length !== 6 || verify.isPending}
        size="lg"
        className="mt-4 w-full gap-2"
      >
        {verify.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        Verify
      </Button>

      <div className="mt-4 text-center text-sm">
        {resendIn > 0 ? (
          <span className="text-neutral-500">Resend in {resendIn}s</span>
        ) : (
          <button
            onClick={() => resend.mutate()}
            className="font-semibold text-neutral-900 hover:underline"
          >
            Resend code
          </button>
        )}
      </div>
    </AuthShell>
  );
}

export default function VerifyOtpPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-neutral-400" /></div>}>
      <OtpForm />
    </Suspense>
  );
}

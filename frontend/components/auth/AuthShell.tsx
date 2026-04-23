'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}

export const AuthShell = ({ title, subtitle, children, footer }: AuthShellProps) => {
  return (
    <div className="grid min-h-screen grid-cols-1 pt-16 lg:grid-cols-2 lg:pt-0">
      <div className="flex items-center justify-center px-4 py-10 md:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md"
        >
          <Link href="/" className="mb-8 flex items-center gap-2 text-xl font-bold">
            <span className="text-2xl">🍽️</span>
            PropStudio
          </Link>
          <h1 className="text-3xl font-bold text-neutral-900">{title}</h1>
          <p className="mt-1 text-sm text-neutral-600">{subtitle}</p>
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-6 text-center text-sm text-neutral-600">{footer}</div>}
        </motion.div>
      </div>
      <div className="relative hidden lg:block">
        <Image
          src="https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=1200&h=1600&fit=crop"
          alt="Food photography studio"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-br from-neutral-900/60 to-neutral-900/20" />
        <div className="absolute bottom-10 left-10 right-10 text-white">
          <p className="text-sm uppercase tracking-widest opacity-75">PropStudio India</p>
          <p className="mt-2 text-2xl font-semibold leading-snug">
            &ldquo;No melting. No waste. Just perfect shots every time.&rdquo;
          </p>
        </div>
      </div>
    </div>
  );
};

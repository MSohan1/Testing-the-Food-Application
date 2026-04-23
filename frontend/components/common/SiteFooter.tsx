'use client';

import Link from 'next/link';
import { Mail, Instagram, Facebook, Twitter } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { toast } from 'sonner';

export const SiteFooter = () => {
  const [email, setEmail] = useState('');

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) {
      toast.error('Enter a valid email');
      return;
    }
    toast.success('Subscribed! Check your inbox.');
    setEmail('');
  };

  return (
    <footer className="border-t border-neutral-200 bg-neutral-950 text-neutral-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-4 md:px-6">
        <div className="space-y-4">
          <Link href="/" className="flex items-center gap-2 text-xl font-bold text-white">
            <span className="text-2xl">🍽️</span>
            PropStudio
          </Link>
          <p className="text-sm text-neutral-400">
            Hyper-realistic food props handcrafted in India for photographers, filmmakers, and
            restaurants worldwide.
          </p>
          <div className="flex gap-2">
            <Link
              href="#"
              aria-label="Instagram"
              className="rounded-md p-2 text-neutral-400 hover:bg-neutral-800 hover:text-white"
            >
              <Instagram className="h-5 w-5" />
            </Link>
            <Link
              href="#"
              aria-label="Facebook"
              className="rounded-md p-2 text-neutral-400 hover:bg-neutral-800 hover:text-white"
            >
              <Facebook className="h-5 w-5" />
            </Link>
            <Link
              href="#"
              aria-label="Twitter"
              className="rounded-md p-2 text-neutral-400 hover:bg-neutral-800 hover:text-white"
            >
              <Twitter className="h-5 w-5" />
            </Link>
          </div>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-semibold text-white">Shop</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="/products" className="hover:text-white">All Products</Link></li>
            <li><Link href="/products?category=bakery" className="hover:text-white">Bakery</Link></li>
            <li><Link href="/products?category=pizza" className="hover:text-white">Pizza</Link></li>
            <li><Link href="/products?category=beverages" className="hover:text-white">Beverages</Link></li>
            <li><Link href="/products?sort=newest" className="hover:text-white">New Arrivals</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-semibold text-white">Company</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="#" className="hover:text-white">About Us</Link></li>
            <li><Link href="#" className="hover:text-white">Sustainability</Link></li>
            <li><Link href="#" className="hover:text-white">Shipping Policy</Link></li>
            <li><Link href="#" className="hover:text-white">GST Invoice</Link></li>
            <li><Link href="#" className="hover:text-white">Contact</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-semibold text-white">Newsletter</h4>
          <p className="mb-3 text-sm text-neutral-400">
            New props, behind-the-scenes, and shooting tips.
          </p>
          <form onSubmit={handleSubscribe} className="flex gap-2">
            <input
              type="email"
              placeholder="you@studio.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1 rounded-md border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm text-white placeholder-neutral-500 focus:border-amber-500 focus:outline-none"
            />
            <Button type="submit" size="sm" aria-label="Subscribe">
              <Mail className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </div>

      <div className="border-t border-neutral-800 py-5">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 text-sm md:flex-row md:px-6">
          <p className="text-neutral-500">
            &copy; {new Date().getFullYear()} PropStudio India Pvt Ltd. GSTIN: 27ABCDE1234F1Z5
          </p>
          <div className="flex gap-5">
            <Link href="#" className="text-neutral-500 hover:text-white">Privacy</Link>
            <Link href="#" className="text-neutral-500 hover:text-white">Terms</Link>
            <Link href="#" className="text-neutral-500 hover:text-white">Refunds</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

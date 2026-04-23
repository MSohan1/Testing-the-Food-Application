import Link from 'next/link';
import { categories } from '@/data/categories';
import { products } from '@/data/products';

export const Hero = () => {
  const avgRating = (
    products.reduce((sum, product) => sum + product.rating, 0) / products.length
  ).toFixed(1);

  return (
    <section className="relative overflow-hidden bg-neutral-950 pb-20 pt-28 text-white md:pb-24 md:pt-32">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(245,158,11,0.25),_transparent_55%)]" />
      <div className="absolute -left-24 top-20 h-72 w-72 rounded-full bg-amber-400/10 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 md:px-6">
        <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-amber-200">
          Built for serious food shoots
        </span>

        <h1 className="mt-6 max-w-4xl text-4xl font-bold leading-tight sm:text-5xl md:text-6xl">
          Hyper-real food props that look fresh from every camera angle.
        </h1>

        <p className="mt-5 max-w-2xl text-base text-neutral-200 md:text-lg">
          From burgers to bakery hero shots, PropStudio gives teams long-lasting, studio-ready
          props without melting, spoilage, or daily prep costs.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/products"
            className="rounded-md bg-amber-400 px-6 py-3 text-sm font-semibold text-neutral-900 transition hover:bg-amber-300"
          >
            Shop All Props
          </Link>
          <Link
            href="/products?sort=rating"
            className="rounded-md border border-white/25 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            Explore Best Rated
          </Link>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-white/15 bg-white/5 p-4 backdrop-blur">
            <p className="text-2xl font-bold">{products.length}+</p>
            <p className="text-sm text-neutral-300">Hand-finished products</p>
          </div>
          <div className="rounded-xl border border-white/15 bg-white/5 p-4 backdrop-blur">
            <p className="text-2xl font-bold">{categories.length}</p>
            <p className="text-sm text-neutral-300">Specialized categories</p>
          </div>
          <div className="rounded-xl border border-white/15 bg-white/5 p-4 backdrop-blur">
            <p className="text-2xl font-bold">{avgRating}/5</p>
            <p className="text-sm text-neutral-300">Average customer rating</p>
          </div>
        </div>
      </div>
    </section>
  );
};

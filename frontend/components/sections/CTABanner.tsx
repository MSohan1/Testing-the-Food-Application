import Link from 'next/link';

export const CTABanner = () => {
  return (
    <section className="bg-white py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="rounded-3xl bg-neutral-900 px-6 py-10 text-white md:px-10 md:py-14">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-300">
            Ready to upgrade your food shoots?
          </p>
          <h2 className="mt-3 max-w-3xl text-3xl font-bold leading-tight md:text-4xl">
            Build a durable prop library once, then scale campaigns with predictable quality.
          </h2>
          <p className="mt-4 max-w-2xl text-neutral-300">
            Explore studio-grade props for ads, menus, social media, and storefront displays.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/products"
              className="rounded-md bg-amber-400 px-6 py-3 text-sm font-semibold text-neutral-900 transition hover:bg-amber-300"
            >
              Browse Products
            </Link>
            <Link
              href="/register"
              className="rounded-md border border-white/25 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Create Account
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

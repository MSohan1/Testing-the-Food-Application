import Link from 'next/link';
import { categories } from '@/data/categories';

export const FeaturedCategories = () => {
  return (
    <section className="bg-neutral-50 py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold text-neutral-900 md:text-4xl">Featured Categories</h2>
            <p className="mt-3 text-neutral-600">Curated collections for your most requested shot styles.</p>
          </div>
          <Link href="/products" className="text-sm font-semibold text-neutral-900 hover:underline">
            View all
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.slice(0, 6).map((category) => (
            <Link
              key={category.id}
              href={`/products?category=${category.slug}`}
              className="group overflow-hidden rounded-2xl border border-neutral-200 bg-white transition hover:-translate-y-0.5 hover:shadow-lg"
            >
              <div className="h-52 overflow-hidden bg-neutral-100">
                <img
                  src={category.image}
                  alt={category.name}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                />
              </div>
              <div className="p-4">
                <h3 className="text-lg font-semibold text-neutral-900">{category.name}</h3>
                <p className="mt-1 text-sm text-neutral-600">{category.description}</p>
                <p className="mt-3 text-xs font-medium uppercase tracking-wide text-neutral-500">
                  {category.count} props
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

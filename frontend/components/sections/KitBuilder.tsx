import Link from 'next/link';

const quickKits = [
  {
    id: 'kit_social',
    name: 'Social Content Starter Kit',
    includes: 'Burger, beverage, and dessert hero props',
    href: '/products?sort=newest',
  },
  {
    id: 'kit_menu',
    name: 'Restaurant Menu Kit',
    includes: 'Pizza, bakery, and cake collection for full menus',
    href: '/products?category=pizza',
  },
  {
    id: 'kit_premium',
    name: 'Premium Campaign Kit',
    includes: 'Best sellers for large ad and OOH productions',
    href: '/products?sort=rating',
  },
];

export const KitBuilder = () => {
  return (
    <section className="bg-neutral-950 py-16 text-white md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <h2 className="text-3xl font-bold md:text-4xl">Build your shoot kit faster</h2>
        <p className="mt-3 max-w-2xl text-neutral-300">
          Start with one of our recommended bundles and customize by category, rating, or budget.
        </p>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {quickKits.map((kit) => (
            <article
              key={kit.id}
              className="rounded-2xl border border-white/15 bg-white/5 p-5 backdrop-blur"
            >
              <h3 className="text-lg font-semibold text-white">{kit.name}</h3>
              <p className="mt-2 text-sm text-neutral-300">{kit.includes}</p>
              <Link
                href={kit.href}
                className="mt-5 inline-flex rounded-md bg-amber-400 px-4 py-2 text-sm font-semibold text-neutral-900 transition hover:bg-amber-300"
              >
                Start with this kit
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

const testimonials = [
  {
    id: 't1',
    name: 'Riya Menon',
    role: 'Food Photographer, Mumbai',
    quote:
      'The same prop set has survived 14 long campaign days. Lighting consistency is miles better than real food setups.',
  },
  {
    id: 't2',
    name: 'Arjun Patel',
    role: 'Creative Director, D2C Brand',
    quote:
      'We cut prep time by almost half and our reshoots are now predictable. The burger and dessert sets look unreal on camera.',
  },
  {
    id: 't3',
    name: 'Naina Shah',
    role: 'Menu Content Lead, QSR Chain',
    quote:
      'Every city got identical visuals using one prop standard. That level of consistency was impossible for us before.',
  },
];

export const Testimonials = () => {
  return (
    <section className="bg-neutral-50 py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <h2 className="text-3xl font-bold text-neutral-900 md:text-4xl">What creators say</h2>
        <p className="mt-3 max-w-2xl text-neutral-600">
          Teams across studio, restaurant, and ad production workflows rely on our props daily.
        </p>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {testimonials.map((item) => (
            <article key={item.id} className="rounded-2xl border border-neutral-200 bg-white p-6">
              <p className="text-sm leading-6 text-neutral-700">"{item.quote}"</p>
              <div className="mt-5 border-t border-neutral-100 pt-4">
                <p className="font-semibold text-neutral-900">{item.name}</p>
                <p className="text-sm text-neutral-500">{item.role}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

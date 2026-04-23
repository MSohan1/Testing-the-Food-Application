const painPoints = [
  'Real food melts, wilts, and changes texture under lights.',
  'Reshoots demand repeated food styling and wastage.',
  'Campaign timelines get blocked by prep and shelf-life limits.',
];

const solutions = [
  'Props hold shape and texture for long, high-heat sessions.',
  'One-time purchase, repeatable usage across campaigns.',
  'Fast setup and consistent output across every shoot day.',
];

export const ProblemVsSolution = () => {
  return (
    <section className="bg-white py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-bold text-neutral-900 md:text-4xl">Why teams switch to props</h2>
          <p className="mt-3 text-neutral-600">
            Keep creative quality high while reducing the hidden cost and stress of real-food
            production.
          </p>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          <article className="rounded-2xl border border-rose-200 bg-rose-50 p-6">
            <h3 className="text-lg font-semibold text-rose-900">With Real Food</h3>
            <ul className="mt-4 space-y-3 text-sm text-rose-900/90">
              {painPoints.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1 h-2 w-2 rounded-full bg-rose-500" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </article>

          <article className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
            <h3 className="text-lg font-semibold text-emerald-900">With PropStudio Props</h3>
            <ul className="mt-4 space-y-3 text-sm text-emerald-900/90">
              {solutions.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1 h-2 w-2 rounded-full bg-emerald-500" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
};

const rows = [
  { metric: 'Heat endurance in studio lights', realFood: '15-45 minutes', props: '4-8 hours' },
  { metric: 'Per-shoot prep cost', realFood: 'High and recurring', props: 'One-time investment' },
  { metric: 'Visual consistency across takes', realFood: 'Varies each setup', props: 'Highly consistent' },
  { metric: 'Waste and spoilage', realFood: 'Frequent', props: 'Minimal' },
];

export const RealVsPropComparison = () => {
  return (
    <section className="bg-white py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <h2 className="text-3xl font-bold text-neutral-900 md:text-4xl">Real food vs prop workflow</h2>
        <p className="mt-3 max-w-2xl text-neutral-600">
          A practical comparison based on common ad-shoot and menu-production scenarios.
        </p>

        <div className="mt-8 overflow-hidden rounded-2xl border border-neutral-200">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-neutral-900 text-white">
              <tr>
                <th className="px-4 py-3 font-semibold md:px-6">Metric</th>
                <th className="px-4 py-3 font-semibold md:px-6">Real Food</th>
                <th className="px-4 py-3 font-semibold md:px-6">PropStudio Props</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.metric} className="border-t border-neutral-200 bg-white">
                  <td className="px-4 py-3 font-medium text-neutral-900 md:px-6">{row.metric}</td>
                  <td className="px-4 py-3 text-neutral-600 md:px-6">{row.realFood}</td>
                  <td className="px-4 py-3 text-emerald-700 md:px-6">{row.props}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};

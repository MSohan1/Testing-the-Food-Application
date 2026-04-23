const galleryItems = [
  {
    id: 'g1',
    title: 'Burger billboard campaign',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1200&h=900&fit=crop',
  },
  {
    id: 'g2',
    title: 'Pizza menu refresh',
    image: 'https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?w=1200&h=900&fit=crop',
  },
  {
    id: 'g3',
    title: 'Dessert social campaign',
    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=1200&h=900&fit=crop',
  },
  {
    id: 'g4',
    title: 'Beverage product launch',
    image: 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=1200&h=900&fit=crop',
  },
];

export const RealShootsGallery = () => {
  return (
    <section id="gallery" className="bg-white py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <h2 className="text-3xl font-bold text-neutral-900 md:text-4xl">Real Shoots Gallery</h2>
        <p className="mt-3 max-w-2xl text-neutral-600">
          A quick look at the output quality teams get when they switch to durable, camera-ready
          props.
        </p>

        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {galleryItems.map((item) => (
            <article key={item.id} className="group overflow-hidden rounded-2xl border border-neutral-200 bg-white">
              <div className="h-64 overflow-hidden bg-neutral-100">
                <img
                  src={item.image}
                  alt={item.title}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-4">
                <p className="text-sm font-semibold uppercase tracking-wide text-neutral-500">Client work</p>
                <h3 className="mt-1 text-lg font-semibold text-neutral-900">{item.title}</h3>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

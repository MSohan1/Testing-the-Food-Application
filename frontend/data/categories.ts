export interface Category {
  id: string;
  name: string;
  slug: string;
  count: number;
  image: string;
  description: string;
}

export const categories: Category[] = [
  {
    id: 'cat_bakery',
    name: 'Bakery',
    slug: 'bakery',
    count: 24,
    image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600&h=600&fit=crop',
    description: 'Breads, pastries, donuts, and artisan baked goods',
  },
  {
    id: 'cat_ice_cream',
    name: 'Ice Cream',
    slug: 'ice-cream',
    count: 18,
    image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=600&h=600&fit=crop',
    description: 'Scoops, cones, sundaes, and frozen desserts',
  },
  {
    id: 'cat_pizza',
    name: 'Pizza',
    slug: 'pizza',
    count: 12,
    image: 'https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?w=600&h=600&fit=crop',
    description: 'Full pies, slices, and signature pizza styles',
  },
  {
    id: 'cat_burger',
    name: 'Burger',
    slug: 'burger',
    count: 16,
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&h=600&fit=crop',
    description: 'Gourmet burgers, sliders, and sandwich props',
  },
  {
    id: 'cat_cakes',
    name: 'Cakes',
    slug: 'cakes',
    count: 20,
    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600&h=600&fit=crop',
    description: 'Celebration cakes, tarts, and dessert plates',
  },
  {
    id: 'cat_beverages',
    name: 'Beverages',
    slug: 'beverages',
    count: 14,
    image: 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=600&h=600&fit=crop',
    description: 'Coffee, tea, cocktails, and drink props',
  },
];

export const findCategoryBySlug = (slug: string): Category | undefined => {
  return categories.find((c) => c.slug === slug);
};

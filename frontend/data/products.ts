export type ProductBadge = 'Best Seller' | 'New Arrival' | 'Limited' | 'Sale';

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  longDescription: string;
  pricePaise: number;
  mrpPaise: number;
  gstRate: number;
  hsnCode: string;
  stockQty: number;
  categoryId: string;
  categoryName: string;
  images: string[];
  badge?: ProductBadge;
  rating: number;
  reviewCount: number;
  specs: Record<string, string>;
  isActive: boolean;
}

export const products: Product[] = [
  {
    id: 'prd_001',
    name: 'Gourmet Burger Trio',
    slug: 'gourmet-burger-trio',
    description: 'Three perfectly styled burger props with detailed lettuce, cheese, and buns.',
    longDescription:
      'Crafted from high-grade polyresin, this trio features a classic cheeseburger, a bacon double, and a veggie patty—each with hand-painted details that survive thousands of shots. Built to withstand studio lights and rough handling on film sets. Backed by our 2-year durability warranty.',
    pricePaise: 749900,
    mrpPaise: 899900,
    gstRate: 18,
    hsnCode: '95030090',
    stockQty: 24,
    categoryId: 'cat_burger',
    categoryName: 'Burger',
    images: [
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=800&h=800&fit=crop',
    ],
    badge: 'Best Seller',
    rating: 4.8,
    reviewCount: 127,
    specs: {
      Material: 'Polyresin + silicone accents',
      Weight: '1.2 kg',
      Dimensions: '12 x 12 x 9 cm (each)',
      Warranty: '2 years',
      'Made In': 'India',
    },
    isActive: true,
  },
  {
    id: 'prd_002',
    name: 'Artisan Pizza Set',
    slug: 'artisan-pizza-set',
    description: 'Three signature pizza styles with hand-painted toppings and cheese pulls.',
    longDescription:
      'Margherita, Pepperoni, and Quattro Formaggi—each 12-inch pie is cast from real pizzas and finished with scalable cheese-pull techniques that photographers love. Heat-resistant up to 60°C under studio lights.',
    pricePaise: 1099900,
    mrpPaise: 1299900,
    gstRate: 18,
    hsnCode: '95030090',
    stockQty: 18,
    categoryId: 'cat_pizza',
    categoryName: 'Pizza',
    images: [
      'https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&h=800&fit=crop',
    ],
    badge: 'New Arrival',
    rating: 4.9,
    reviewCount: 84,
    specs: {
      Material: 'Silicone + polyresin base',
      Weight: '850 g',
      Dimensions: '30 cm diameter',
      Warranty: '2 years',
      'Made In': 'India',
    },
    isActive: true,
  },
  {
    id: 'prd_003',
    name: 'Croissant Collection',
    slug: 'croissant-collection',
    description: 'Golden, flaky croissants with perfect lamination detail.',
    longDescription:
      'A set of 6 realistic croissants with hand-shaped layered lamination. Perfect for bakery displays, café menu shoots, and French-themed food photography.',
    pricePaise: 499900,
    mrpPaise: 599900,
    gstRate: 12,
    hsnCode: '95030090',
    stockQty: 42,
    categoryId: 'cat_bakery',
    categoryName: 'Bakery',
    images: [
      'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1509365465985-25d11c17e812?w=800&h=800&fit=crop',
    ],
    rating: 4.7,
    reviewCount: 56,
    specs: {
      Material: 'Lightweight foam + resin finish',
      Weight: '40 g each',
      Count: '6 pieces',
      Warranty: '1 year',
      'Made In': 'India',
    },
    isActive: true,
  },
  {
    id: 'prd_004',
    name: 'Ice Cream Dream Kit',
    slug: 'ice-cream-dream-kit',
    description: 'Premium ice cream scoops in 6 flavors with cone props.',
    longDescription:
      'No melting, no mess. Six scoops (vanilla, chocolate, strawberry, pistachio, mint choc chip, coffee) with matching waffle cones and cups. Perfect for dairy campaigns, menu shoots, and OOH ad production.',
    pricePaise: 1299900,
    mrpPaise: 1499900,
    gstRate: 18,
    hsnCode: '95030090',
    stockQty: 15,
    categoryId: 'cat_ice_cream',
    categoryName: 'Ice Cream',
    images: [
      'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1501443762994-82bd5dace89a?w=800&h=800&fit=crop',
    ],
    badge: 'Best Seller',
    rating: 4.9,
    reviewCount: 203,
    specs: {
      Material: 'Textured resin with glossy finish',
      Weight: '2.1 kg total',
      'Scoop Count': '6 flavors + 4 cones + 2 cups',
      Warranty: '2 years',
      'Made In': 'India',
    },
    isActive: true,
  },
  {
    id: 'prd_005',
    name: 'Decadent Cake Varieties',
    slug: 'decadent-cake-varieties',
    description: 'Layered cakes with frosting and garnish details.',
    longDescription:
      'Three bakery-grade cake props: chocolate ganache, red velvet, and fruit tart. Each with realistic frosting texture, berries, and edible-looking garnishes (not edible, of course).',
    pricePaise: 999900,
    mrpPaise: 1199900,
    gstRate: 18,
    hsnCode: '95030090',
    stockQty: 20,
    categoryId: 'cat_cakes',
    categoryName: 'Cakes',
    images: [
      'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=800&h=800&fit=crop',
    ],
    rating: 4.6,
    reviewCount: 91,
    specs: {
      Material: 'Polyresin + acrylic frosting',
      Weight: '1.8 kg',
      Dimensions: '22 cm diameter each',
      Warranty: '2 years',
      'Made In': 'India',
    },
    isActive: true,
  },
  {
    id: 'prd_006',
    name: 'Beverage Prop Assortment',
    slug: 'beverage-prop-assortment',
    description: 'Coffee, tea, and cocktail props with realistic liquids.',
    longDescription:
      'Cold brew, masala chai, mojito, and a cappuccino with perfect foam—all suspended in crystal-clear resin. No condensation, no melting ice, no evaporation.',
    pricePaise: 849900,
    mrpPaise: 999900,
    gstRate: 18,
    hsnCode: '95030090',
    stockQty: 28,
    categoryId: 'cat_beverages',
    categoryName: 'Beverages',
    images: [
      'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=800&h=800&fit=crop',
    ],
    badge: 'New Arrival',
    rating: 4.8,
    reviewCount: 72,
    specs: {
      Material: 'Crystal resin in real glassware',
      Weight: '2.4 kg set',
      Count: '4 beverages',
      Warranty: '2 years',
      'Made In': 'India',
    },
    isActive: true,
  },
  {
    id: 'prd_007',
    name: 'Sushi Selection Box',
    slug: 'sushi-selection-box',
    description: 'Hyper-realistic sushi rolls and nigiri pieces.',
    longDescription:
      'Traditional Japanese sushi props: California roll, salmon nigiri, tuna sashimi, tamago, and ebi. Includes wooden serving board, soy sauce dish, and chopsticks.',
    pricePaise: 1199900,
    mrpPaise: 1399900,
    gstRate: 18,
    hsnCode: '95030090',
    stockQty: 12,
    categoryId: 'cat_bakery',
    categoryName: 'Japanese',
    images: [
      'https://images.unsplash.com/photo-1553621042-f6ddd29419a1?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=800&h=800&fit=crop',
    ],
    badge: 'Limited',
    rating: 4.9,
    reviewCount: 38,
    specs: {
      Material: 'Food-grade polymer clay + resin',
      Weight: '1.1 kg set',
      'Piece Count': '12 pieces + accessories',
      Warranty: '2 years',
      'Made In': 'India',
    },
    isActive: true,
  },
  {
    id: 'prd_008',
    name: 'Donut Paradise Pack',
    slug: 'donut-paradise-pack',
    description: 'Assorted donuts with realistic glazes and sprinkles.',
    longDescription:
      'A dozen donut props in 6 styles: glazed, chocolate frosted, pink sprinkles, Boston cream, maple, and cruller. The glossy glaze finish reads beautifully on camera.',
    pricePaise: 599900,
    mrpPaise: 749900,
    gstRate: 12,
    hsnCode: '95030090',
    stockQty: 35,
    categoryId: 'cat_bakery',
    categoryName: 'Bakery',
    images: [
      'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1527515545081-5db817172677?w=800&h=800&fit=crop',
    ],
    badge: 'Sale',
    rating: 4.7,
    reviewCount: 164,
    specs: {
      Material: 'Lightweight resin + glossy finish',
      Weight: '60 g each',
      Count: '12 donuts',
      Warranty: '1 year',
      'Made In': 'India',
    },
    isActive: true,
  },
];

export const findProductBySlug = (slug: string): Product | undefined => {
  return products.find((p) => p.slug === slug);
};

export const findProductById = (id: string): Product | undefined => {
  return products.find((p) => p.id === id);
};

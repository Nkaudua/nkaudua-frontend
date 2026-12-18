/* Mock catalogue. Swap these functions for API calls when the backend exists. */

export type CategoryId = 'live' | 'dressed' | 'frozen' | 'processed';

export interface Category {
  id: CategoryId;
  name: string;
  tagline: string;
  image: string;
}

export interface Product {
  id: string;
  name: string;
  category: CategoryId;
  price: number;
  unit: 'bird' | 'kg';
  rating: number;
  reviews: number;
  reviewsLabel: string;
  badge?: 'Fresh' | 'Popular';
  inStock: boolean;
  stock: number;
  popularity: number;
  image: string;
  /** Optional alternative photos for the bestseller card and the shop grid. */
  cardImage?: string;
  shopImage?: string;
  gallery?: string[];
  short: string;
  description: string;
  highlights: string[];
}

export const CATEGORIES: Category[] = [
  { id: 'live', name: 'Live Chicken', tagline: 'Healthy & Strong', image: '/images/cat-live-v2.jpg' },
  { id: 'dressed', name: 'Dressed Chicken', tagline: 'Clean & Fresh', image: '/images/cat-dressed.jpg' },
  { id: 'frozen', name: 'Frozen Chicken', tagline: 'Longer Freshness', image: '/images/cat-frozen.jpg' },
  { id: 'processed', name: 'Processed Cuts', tagline: 'Convenient Packs', image: '/images/cat-processed.jpg' },
];

const FRESH = ['100% Fresh', 'Hygienically Processed', 'Rich in Protein'];
const LIVE = ['Farm Raised', 'Vaccinated', 'Healthy & Strong'];
const DRESSED = ['100% Fresh', 'Hygienically Processed', 'Ready to Cook'];

export const PRODUCTS: Product[] = [
  {
    id: 'whole-chicken', name: 'Whole Chicken', category: 'dressed', price: 7500, unit: 'bird',
    rating: 4.8, reviews: 2350, reviewsLabel: '2k+', badge: 'Fresh', inStock: true, stock: 140, popularity: 100,
    image: '/images/whole-chicken.jpg',
    cardImage: '/images/whole-chicken-card.jpg',
    shopImage: '/images/shop-whole-chicken.jpg',
    gallery: ['/images/whole-chicken.jpg', '/images/hero.jpg', '/images/shop-banner.jpg', '/images/cat-dressed.jpg', '/images/cat-frozen.jpg'],
    short: 'Fresh and healthy whole chicken, perfect for your family meals.',
    description: 'Our whole chicken is sourced from healthy farms, processed under strict hygiene standards, and delivered fresh to your door.',
    highlights: FRESH,
  },
  {
    id: 'chicken-drumsticks', name: 'Chicken Drumsticks', category: 'frozen', price: 6500, unit: 'kg',
    rating: 4.7, reviews: 1240, reviewsLabel: '1.2k+', badge: 'Popular', inStock: true, stock: 120, popularity: 95,
    image: '/images/drumsticks.jpg',
    shopImage: '/images/shop-drumsticks.jpg',
    short: 'Juicy, meaty drumsticks, ideal for grilling, frying and pepper soup.',
    description: 'Hand-cut drumsticks from farm-raised birds, cleaned, chilled and packed the same day.',
    highlights: FRESH,
  },
  {
    id: 'chicken-wings', name: 'Chicken Wings', category: 'frozen', price: 5500, unit: 'kg',
    rating: 4.8, reviews: 812, reviewsLabel: '800+', badge: 'Fresh', inStock: true, stock: 110, popularity: 92,
    image: '/images/wings.jpg',
    shopImage: '/images/shop-wings.jpg',
    short: 'Tender wings, perfect for suya, peppered wings and party trays.',
    description: 'Whole wings, cleaned and trimmed, flash-chilled to lock in freshness.',
    highlights: FRESH,
  },
  {
    id: 'chicken-thighs', name: 'Chicken Thighs', category: 'frozen', price: 5000, unit: 'kg',
    rating: 4.7, reviews: 704, reviewsLabel: '700+', inStock: true, stock: 95, popularity: 90,
    image: '/images/thighs.jpg',
    shopImage: '/images/shop-thighs.jpg',
    short: 'Succulent thighs with rich flavour, great for stews and roasting.',
    description: 'Bone-in thighs from healthy birds, hygienically processed and packed.',
    highlights: FRESH,
  },
  {
    id: 'live-broiler', name: 'Live Broiler', category: 'live', price: 9000, unit: 'bird',
    rating: 4.6, reviews: 320, reviewsLabel: '300+', inStock: true, stock: 80, popularity: 80,
    image: '/images/live-chicken.jpg',
    cardImage: '/images/live-chicken-wide.jpg',
    short: 'Healthy, well-fed live broiler, ready for your celebration.',
    description: 'Farm-raised broilers, vaccinated and well cared for, delivered live to you.',
    highlights: LIVE,
  },
  {
    id: 'live-old-layer', name: 'Live Old Layer', category: 'live', price: 6000, unit: 'bird',
    rating: 4.5, reviews: 210, reviewsLabel: '200+', inStock: true, stock: 70, popularity: 70,
    image: '/images/cat-live-v2.jpg',
    short: 'Firm, flavourful old layer, the classic choice for native soups.',
    description: 'Mature layers with firm, tasty meat, delivered live from our partner farms.',
    highlights: LIVE,
  },
  {
    id: 'live-cockerel', name: 'Live Cockerel', category: 'live', price: 8000, unit: 'bird',
    rating: 4.6, reviews: 150, reviewsLabel: '150+', inStock: true, stock: 60, popularity: 65,
    image: '/images/live-chicken.jpg',
    cardImage: '/images/live-chicken-wide.jpg',
    short: 'Strong, healthy cockerel with rich, tasty meat.',
    description: 'Free-range cockerels raised on quality feed and delivered live.',
    highlights: ['Free Range', 'Vaccinated', 'Healthy & Strong'],
  },
  {
    id: 'dressed-broiler', name: 'Dressed Broiler', category: 'dressed', price: 8500, unit: 'bird',
    rating: 4.7, reviews: 430, reviewsLabel: '400+', badge: 'Fresh', inStock: true, stock: 90, popularity: 85,
    image: '/images/cat-dressed.jpg',
    short: 'Cleaned and dressed broiler, ready to cook.',
    description: 'Slaughtered, defeathered and cleaned under strict hygiene standards.',
    highlights: DRESSED,
  },
  {
    id: 'dressed-old-layer', name: 'Dressed Old Layer', category: 'dressed', price: 6500, unit: 'bird',
    rating: 4.5, reviews: 180, reviewsLabel: '180+', inStock: true, stock: 75, popularity: 60,
    image: '/images/cat-dressed.jpg',
    short: 'Dressed old layer, cleaned and ready for your pot.',
    description: 'Mature layers, hygienically dressed and chilled for freshness.',
    highlights: DRESSED,
  },
  {
    id: 'dressed-cockerel', name: 'Dressed Cockerel', category: 'dressed', price: 7000, unit: 'bird',
    rating: 4.4, reviews: 95, reviewsLabel: '90+', inStock: false, stock: 0, popularity: 50,
    image: '/images/cat-dressed.jpg',
    short: 'Cleaned cockerel with firm, flavourful meat.',
    description: 'Free-range cockerels, dressed and cleaned, ready to cook.',
    highlights: DRESSED,
  },
  {
    id: 'breast-fillet', name: 'Chicken Breast Fillet', category: 'processed', price: 7000, unit: 'kg',
    rating: 4.8, reviews: 260, reviewsLabel: '250+', inStock: true, stock: 85, popularity: 75,
    image: '/images/cat-processed.jpg',
    short: 'Boneless, skinless breast fillets, lean and versatile.',
    description: 'Premium boneless breast, trimmed and vacuum packed for convenience.',
    highlights: ['Boneless', 'Lean Protein', 'Vacuum Packed'],
  },
  {
    id: 'gizzard-pack', name: 'Gizzard & Liver Pack', category: 'processed', price: 4000, unit: 'kg',
    rating: 4.6, reviews: 140, reviewsLabel: '140+', inStock: true, stock: 55, popularity: 55,
    image: '/images/cat-processed.jpg',
    short: 'Cleaned gizzards and liver, perfect for peppered gizzard and dodo.',
    description: 'Thoroughly cleaned gizzards and liver, packed in convenient portions.',
    highlights: ['Cleaned', 'Hygienically Packed', 'Rich in Iron'],
  },
];

export const BESTSELLER_IDS = ['whole-chicken', 'chicken-drumsticks', 'chicken-wings', 'chicken-thighs'];
export const DELIVERY_FEE = 1000;
export const MAX_PRICE = 10000;

export function getProduct(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

export function getBestsellers(): Product[] {
  return BESTSELLER_IDS.map((id) => getProduct(id)).filter((p): p is Product => Boolean(p));
}

export function getCategory(id: string): Category | undefined {
  return CATEGORIES.find((c) => c.id === id);
}

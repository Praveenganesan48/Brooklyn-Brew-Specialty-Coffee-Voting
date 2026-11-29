export type CoffeeCategory =
  | 'Indian Coffee'
  | 'American Coffee'
  | 'Japanese Coffee';

export type VesselType =
  | 'brass-dabarah'
  | 'ceramic-mug'
  | 'tall-iced-glass'
  | 'nitro-stout'
  | 'kyoto-glass'
  | 'v60-carafe'
  | 'siphon'
  | 'espresso-demitasse';

export interface CoffeeItem {
  id: number;
  slug: string;
  name: string;
  category: CoffeeCategory;
  origin: string;
  roast_level: 'Light' | 'Medium-Light' | 'Medium' | 'Medium-Dark' | 'Dark';
  tasting_notes: string;
  description: string;
  brew_method: string;
  vessel_type: VesselType;
  price_inr: number;
  is_signature: boolean;
  image_url: string | null;
  rating: number;
  total_votes: number;
  has_voted?: boolean;
  user_score?: number | null;
}

export interface CoffeeStats {
  totalCoffees: number;
  totalVotes: number;
  averageRating: number;
}

export interface CoffeesResponse {
  coffees: CoffeeItem[];
  popular: CoffeeItem[];
  stats: CoffeeStats;
}

export interface VoteResponse {
  message: string;
  coffee: CoffeeItem;
  popular: CoffeeItem[];
  stats: CoffeeStats;
}

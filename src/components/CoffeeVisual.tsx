import { useState } from 'react';
import type { CoffeeItem } from '../types/coffee.ts';
import { CoffeeSteam } from './CoffeeSteam.tsx';

interface CoffeeVisualProps {
  coffee: CoffeeItem;
  priority?: boolean;
}

const COFFEE_PHOTO_MAP: Record<string, string> = {
  // Indian Coffee (10)
  'madras-degree-coffee': '/src/assets/images/bb_v2_madras_degree_coffee.jpg',
  'kumbakonam-filter-kaapi': '/src/assets/images/bb_v2_kumbakonam_filter_kaapi.jpg',
  'coorg-estate-black': '/src/assets/images/bb_v2_coorg_estate_black.jpg',
  'malabar-monsoon-espresso': '/src/assets/images/bb_v2_malabar_monsoon_espresso.jpg',
  'nilgiri-spice-mocha': '/src/assets/images/bb_v2_nilgiri_spice_mocha.jpg',
  'wayanad-jaggery-latte': '/src/assets/images/bb_v2_wayanad_jaggery_latte.jpg',
  'chikmagalur-pour-over': '/src/assets/images/bb_v2_chikmagalur_pour_over.jpg',
  'sukku-kaapi': '/src/assets/images/bb_v2_sukku_kaapi.jpg',
  'araku-valley-cold-decoction': '/src/assets/images/bb_v2_araku_valley_cold_decoction.jpg',
  'karur-brass-tumbler-cortado': '/src/assets/images/bb_v2_karur_brass_tumbler_cortado.jpg',

  // American Coffee (10)
  'iced-americano': '/src/assets/images/bb_v2_iced_americano.jpg',
  'nitro-cold-brew': '/src/assets/images/bb_v2_nitro_cold_brew.jpg',
  'classic-hot-americano': '/src/assets/images/bb_v2_classic_hot_americano.jpg',
  'brooklyn-caramel-macchiato': '/src/assets/images/bb_v2_brooklyn_caramel_macchiato.jpg',
  'velvet-flat-white': '/src/assets/images/bb_v2_velvet_flat_white.jpg',
  'maple-cinnamon-latte': '/src/assets/images/bb_v2_maple_cinnamon_latte.jpg',
  'dark-chocolate-mocha': '/src/assets/images/bb_v2_dark_chocolate_mocha.jpg',
  'dirty-chai-espresso': '/src/assets/images/bb_v2_dirty_chai_espresso.jpg',
  'vanilla-sweet-cream-cold-brew': '/src/assets/images/bb_v2_vanilla_sweet_cream_cold_brew.jpg',
  'red-eye-drip': '/src/assets/images/bb_v2_red_eye_drip.jpg',

  // Japanese Coffee (10)
  'kyoto-cold-brew': '/src/assets/images/bb_v2_kyoto_cold_brew.jpg',
  'sakura-latte': '/src/assets/images/bb_v2_sakura_latte.jpg',
  'okinawa-brown-sugar-coffee': '/src/assets/images/bb_v2_okinawa_brown_sugar_coffee.jpg',
  'hario-v60-single-origin': '/src/assets/images/bb_v2_hario_v60_single_origin.jpg',
  'japanese-iced-pour-over': '/src/assets/images/bb_v2_japanese_iced_pour_over.jpg',
  'matcha-espresso-fusion': '/src/assets/images/bb_v2_matcha_espresso_fusion.jpg',
  'siphon-vacuum-brew': '/src/assets/images/bb_v2_siphon_vacuum_brew.jpg',
  'hojicha-roasted-latte': '/src/assets/images/bb_v2_hojicha_roasted_latte.jpg',
  'yuzu-espresso-tonic': '/src/assets/images/bb_v2_yuzu_espresso_tonic.jpg',
  'black-sesame-charcoal-latte': '/src/assets/images/bb_v2_black_sesame_charcoal_latte.jpg',
};

function isColdCoffee(coffee: CoffeeItem): boolean {
  const haystack = `${coffee.slug} ${coffee.name} ${coffee.brew_method}`.toLowerCase();
  return (
    haystack.includes('iced') ||
    haystack.includes('cold') ||
    haystack.includes('nitro') ||
    haystack.includes('tonic')
  );
}

export function CoffeeVisual({ coffee, priority = false }: CoffeeVisualProps) {
  const [imageError, setImageError] = useState(false);
  const photoSrc = COFFEE_PHOTO_MAP[coffee.slug] || coffee.image_url;
  const cold = isColdCoffee(coffee);

  if (photoSrc && !imageError) {
    return (
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#DEC6A8]">
        <img
          src={photoSrc}
          alt={coffee.name}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          onError={() => setImageError(true)}
          className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform group-hover:scale-[1.07]"
        />
        <CoffeeSteam mode={cold ? 'cold' : 'hot'} variant="card" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#38271D]/20 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        />
      </div>
    );
  }

  return (
    <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-[#EAD8C0] p-5 text-center">
      <div>
        <p className="font-display text-base font-semibold text-[#38271D]">{coffee.name}</p>
        <p className="mt-1 text-xs text-[#514238]">{coffee.brew_method}</p>
      </div>
    </div>
  );
}

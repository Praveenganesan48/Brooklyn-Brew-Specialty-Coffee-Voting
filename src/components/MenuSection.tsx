import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import type { CoffeeCategory, CoffeeItem } from '../types/coffee.ts';
import { CoffeeCard } from './CoffeeCard.tsx';
import { ensureGsapRegistered, gsap, prefersReducedMotion } from '../lib/gsap.ts';

interface MenuSectionProps {
  coffees: CoffeeItem[];
  onVote: (coffeeId: number, score: number) => Promise<void>;
  votingId: number | null;
}

type CategoryFilter = 'All' | CoffeeCategory;
type SortOption = 'curated' | 'most-voted' | 'highest-rated' | 'price-asc' | 'price-desc';

const CATEGORY_META: Record<CoffeeCategory, { subtitle: string }> = {
  'Indian Coffee': {
    subtitle:
      'Brass filter decoctions, Chikmagalur single-estate pours, and spiced Tamil heritage brews.',
  },
  'American Coffee': {
    subtitle:
      'Double ristrettos, crisp iced americanos, nitrogen draft cold brew, and house caramel classics.',
  },
  'Japanese Coffee': {
    subtitle:
      '12-hour Kyoto slow-drip towers, Hario V60 spirals, glass siphon brews, and Okinawa & Sakura lattes.',
  },
};

const CATEGORY_ORDER: CoffeeCategory[] = [
  'Indian Coffee',
  'American Coffee',
  'Japanese Coffee',
];

export function MenuSection({ coffees, onVote, votingId }: MenuSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('All');
  const [sortBy, setSortBy] = useState<SortOption>('curated');
  const sectionRef = useRef<HTMLElement>(null);
  const hasMountedFilterRef = useRef(false);

  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryFilter, number> = {
      All: coffees.length,
      'Indian Coffee': 0,
      'American Coffee': 0,
      'Japanese Coffee': 0,
    };
    for (const c of coffees) {
      counts[c.category] += 1;
    }
    return counts;
  }, [coffees]);

  const filteredCoffees = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    const matches = coffees.filter((coffee) => {
      if (activeCategory !== 'All' && coffee.category !== activeCategory) {
        return false;
      }
      if (!normalizedQuery) return true;

      return (
        coffee.name.toLowerCase().includes(normalizedQuery) ||
        coffee.origin.toLowerCase().includes(normalizedQuery) ||
        coffee.tasting_notes.toLowerCase().includes(normalizedQuery) ||
        coffee.brew_method.toLowerCase().includes(normalizedQuery) ||
        coffee.category.toLowerCase().includes(normalizedQuery)
      );
    });

    const sorted = [...matches];
    if (sortBy === 'most-voted') {
      sorted.sort((a, b) => b.total_votes - a.total_votes || b.rating - a.rating);
    } else if (sortBy === 'highest-rated') {
      sorted.sort((a, b) => b.rating - a.rating || b.total_votes - a.total_votes);
    } else if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price_inr - b.price_inr);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price_inr - a.price_inr);
    } else {
      sorted.sort((a, b) => a.id - b.id);
    }
    return sorted;
  }, [coffees, searchQuery, activeCategory, sortBy]);

  const showGroupedByCategory = sortBy === 'curated';

  const groupedCategories = useMemo(() => {
    const categoriesToShow =
      activeCategory === 'All' ? CATEGORY_ORDER : [activeCategory];

    return categoriesToShow
      .map((category) => ({
        category,
        items: filteredCoffees.filter((item) => item.category === category),
      }))
      .filter((group) => group.items.length > 0);
  }, [activeCategory, filteredCoffees]);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      gsap.from('[data-menu-divider]', {
        scaleX: 0,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 88%',
          once: true,
        },
      });

      gsap.from('[data-menu-header]', {
        y: 26,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 84%',
          once: true,
        },
      });

      gsap.from('[data-menu-toolbar]', {
        y: 20,
        opacity: 0,
        duration: 0.65,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '[data-menu-toolbar]',
          start: 'top 88%',
          once: true,
        },
      });

      const categoryGroups = gsap.utils.toArray<HTMLElement>('[data-menu-group]');
      categoryGroups.forEach((group) => {
        const cards = group.querySelectorAll('[data-coffee-card]');
        if (cards.length > 0) {
          gsap.from(cards, {
            y: 28,
            opacity: 0,
            duration: 0.6,
            stagger: 0.06,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: group,
              start: 'top 88%',
              once: true,
            },
          });
        }
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!hasMountedFilterRef.current) {
      hasMountedFilterRef.current = true;
      return;
    }
    if (prefersReducedMotion() || !sectionRef.current) return;

    const cards = sectionRef.current.querySelectorAll('[data-coffee-card]');
    if (cards.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        cards,
        { opacity: 0.25, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 0.38,
          stagger: 0.03,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [activeCategory, searchQuery, sortBy]);

  const resetFilters = () => {
    setSearchQuery('');
    setActiveCategory('All');
    setSortBy('curated');
  };

  return (
    <section
      ref={sectionRef}
      id="menu"
      className="relative overflow-hidden bg-[#F5EBDD] py-14 lg:py-20"
    >
      <div aria-hidden="true" className="bb-animated-gradient-warm pointer-events-none absolute inset-0" />
      <span
        data-menu-divider
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 left-0 mx-auto h-[2px] max-w-[1200px] origin-center bg-gradient-to-r from-transparent via-[#A8754F]/55 to-transparent"
      />

      <div className="relative z-10 mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div data-menu-header>
            <p className="text-xs font-medium tracking-wide text-[#8B6347]">
              Full Tasting Menu · 30 Varieties
            </p>
            <h2
              className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#38271D] sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              Explore &amp; Vote for Your Favourite Cup
            </h2>
          </div>
          <p data-menu-header className="max-w-md text-sm leading-relaxed text-[#514238]">
            Pick 1 to 5 stars on any coffee below and submit your vote. All ratings recalculate live
            from verified guest votes.
          </p>
        </div>

        {/* Search, Category Filter & Sort Toolbar */}
        <div
          data-menu-toolbar
          className="mt-8 flex flex-col gap-4 rounded-xl border border-[#D3B999] bg-[#E8D2B8] p-4 shadow-[0_2px_10px_rgba(56,39,29,0.04)] sm:p-5"
        >
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1 lg:max-w-md">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#514238]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by coffee name, origin, or tasting note..."
                aria-label="Search coffee menu"
                className="w-full rounded-lg border border-[#C8AA87] bg-[#FAF4EC] py-2.5 pr-10 pl-10 text-sm text-[#38271D] placeholder:text-[#514238]/70 transition-colors focus:border-[#8B6347] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-[#514238] hover:text-[#38271D]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              <label htmlFor="coffee-sort" className="text-xs font-medium text-[#514238] whitespace-nowrap">
                Sort by
              </label>
              <select
                id="coffee-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="rounded-lg border border-[#C8AA87] bg-[#FAF4EC] px-3 py-2 text-sm font-medium text-[#38271D] transition-colors focus:border-[#8B6347] focus:outline-none"
              >
                <option value="curated">Category &amp; Curated Order</option>
                <option value="most-voted">Most Voted</option>
                <option value="highest-rated">Highest Rated</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5 rounded-lg bg-[#D9BF9E]/60 p-1"
            role="tablist"
            aria-label="Filter coffees by category"
          >
            {(['All', ...CATEGORY_ORDER] as CategoryFilter[]).map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(cat)}
                  className={`cursor-pointer rounded-md px-3.5 py-2 text-xs font-semibold transition-all duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#765239] ${
                    isActive
                      ? 'bg-[#A8754F] text-[#FFFFFF] shadow-sm'
                      : 'text-[#38271D] hover:bg-[#EAD8C0]'
                  }`}
                >
                  {cat === 'All' ? 'All Coffees' : cat}{' '}
                  <span
                    className={`ml-1 font-mono tabular-nums ${
                      isActive ? 'text-[#FFFFFF]/90' : 'text-[#514238]'
                    }`}
                  >
                    ({categoryCounts[cat]})
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Empty Search State */}
        {filteredCoffees.length === 0 ? (
          <div className="mt-10 rounded-xl border border-[#D3B999] bg-[#EAD8C0] px-6 py-14 text-center">
            <p className="font-display text-xl font-medium text-[#38271D]">
              No coffees matched “{searchQuery}”
            </p>
            <p className="mt-2 text-sm text-[#514238]">
              Try searching for Chikmagalur, Kyoto, Sakura, Cold Brew, or reset your filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 inline-flex cursor-pointer items-center justify-center rounded-lg bg-[#A8754F] px-5 py-2.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#8B6347]"
            >
              Reset Search &amp; Filters
            </button>
          </div>
        ) : showGroupedByCategory ? (
          <div className="mt-12 space-y-14">
            {groupedCategories.map(({ category, items }) => (
              <div
                key={category}
                data-menu-group
                id={category.toLowerCase().replace(/\s+/g, '-')}
                className="scroll-mt-24"
              >
                <div className="flex flex-col gap-2 border-b border-[#D6BFA3] pb-4 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h3 className="font-display text-2xl font-semibold text-[#38271D]">
                      {category}
                    </h3>
                    <p className="mt-1 text-sm text-[#514238]">
                      {CATEGORY_META[category].subtitle}
                    </p>
                  </div>
                  <span className="font-mono text-xs font-medium tabular-nums text-[#514238] shrink-0">
                    {items.length} {items.length === 1 ? 'variety' : 'varieties'}
                  </span>
                </div>

                <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7">
                  {items.map((coffee) => (
                    <CoffeeCard
                      key={coffee.id}
                      coffee={coffee}
                      onVote={onVote}
                      isVoting={votingId === coffee.id}
                      variant="menu"
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-10">
            <div className="mb-6 flex items-center justify-between border-b border-[#D6BFA3] pb-3 text-sm text-[#514238]">
              <span>
                Showing <strong className="font-mono tabular-nums text-[#38271D]">{filteredCoffees.length}</strong>{' '}
                {filteredCoffees.length === 1 ? 'coffee' : 'coffees'}
              </span>
              <button
                type="button"
                onClick={resetFilters}
                className="cursor-pointer text-xs font-semibold text-[#8B6347] transition-colors hover:text-[#38271D] hover:underline"
              >
                Reset to Category View
              </button>
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7">
              {filteredCoffees.map((coffee) => (
                <CoffeeCard
                  key={coffee.id}
                  coffee={coffee}
                  onVote={onVote}
                  isVoting={votingId === coffee.id}
                  variant="menu"
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

import { useState } from 'react';
import { Check, Star } from 'lucide-react';
import type { CoffeeItem } from '../types/coffee.ts';
import { CoffeeVisual } from './CoffeeVisual.tsx';

interface CoffeeCardProps {
  coffee: CoffeeItem;
  onVote: (coffeeId: number, score: number) => Promise<void>;
  isVoting: boolean;
  variant?: 'signature' | 'menu';
}

export function CoffeeCard({
  coffee,
  onVote,
  isVoting,
  variant = 'menu',
}: CoffeeCardProps) {
  const [selectedScore, setSelectedScore] = useState<number>(coffee.user_score ?? 5);
  const [hoverScore, setHoverScore] = useState<number | null>(null);

  const activeScore = coffee.has_voted ? (coffee.user_score ?? 5) : (hoverScore ?? selectedScore);

  const handleVoteClick = () => {
    if (coffee.has_voted || isVoting) return;
    void onVote(coffee.id, selectedScore);
  };

  return (
    <article
      data-coffee-card
      className={`group relative flex flex-col overflow-hidden rounded-xl border transition-all duration-300 ease-out ${
        variant === 'signature'
          ? 'bg-[#EAD8C0] border-[#D3B999] shadow-[0_2px_14px_rgba(56,39,29,0.06)] hover:-translate-y-1.5 hover:border-[#A8754F] hover:shadow-[0_16px_34px_rgba(56,39,29,0.14)]'
          : 'bg-[#EAD8C0] border-[#D9C2A4] shadow-[0_1px_8px_rgba(56,39,29,0.04)] hover:-translate-y-1.5 hover:border-[#A8754F] hover:shadow-[0_14px_30px_rgba(56,39,29,0.13)]'
      }`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[2px] bg-gradient-to-r from-transparent via-[#A8754F] to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />

      <CoffeeVisual coffee={coffee} priority={variant === 'signature'} />

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-[#514238]">
          <span className="truncate">
            {coffee.category}
            <span aria-hidden="true"> · </span>
            {coffee.origin}
          </span>
          {coffee.is_signature && (
            <span className="shrink-0 font-semibold text-[#765239] transition-colors duration-200 group-hover:text-[#A8754F]">
              Signature
            </span>
          )}
        </div>

        <div className="mt-2 flex items-baseline justify-between gap-3">
          <h3 className="font-display text-lg font-semibold leading-snug text-[#38271D] transition-colors duration-200 group-hover:text-[#765239]">
            {coffee.name}
          </h3>
          <span className="font-mono text-base font-semibold tabular-nums text-[#38271D] shrink-0">
            ₹{coffee.price_inr}
          </span>
        </div>

        <p className="mt-2 text-sm leading-relaxed text-[#514238] line-clamp-2">
          {coffee.description}
        </p>

        <p className="mt-2.5 text-xs text-[#514238]/90 truncate">{coffee.tasting_notes}</p>

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between border-t border-[#D3B999] pt-3.5 text-xs">
            <div className="flex items-center gap-1.5 text-[#38271D]">
              <Star
                className="h-3.5 w-3.5 fill-[#A8754F] text-[#A8754F] transition-transform duration-300 group-hover:scale-110"
                aria-hidden="true"
              />
              <span className="font-mono font-semibold tabular-nums">
                {coffee.rating.toFixed(2)}
              </span>
              <span className="text-[#514238]" aria-hidden="true">
                ·
              </span>
              <span className="font-mono tabular-nums text-[#514238]">
                {coffee.total_votes} {coffee.total_votes === 1 ? 'vote' : 'votes'}
              </span>
            </div>

            <div
              className="flex items-center gap-0.5"
              role="group"
              aria-label={`Select rating for ${coffee.name}`}
              onMouseLeave={() => setHoverScore(null)}
            >
              {[1, 2, 3, 4, 5].map((starValue) => {
                const filled = starValue <= activeScore;
                return (
                  <button
                    key={starValue}
                    type="button"
                    disabled={coffee.has_voted || isVoting}
                    onMouseEnter={() => {
                      if (!coffee.has_voted) setHoverScore(starValue);
                    }}
                    onClick={() => setSelectedScore(starValue)}
                    aria-label={`Rate ${starValue} out of 5 stars`}
                    className={`p-1 rounded transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#765239] ${
                      coffee.has_voted
                        ? 'cursor-default'
                        : 'cursor-pointer hover:scale-125 active:scale-95'
                    }`}
                  >
                    <Star
                      className={`h-3.5 w-3.5 transition-colors duration-150 ${
                        filled
                          ? 'fill-[#A8754F] text-[#A8754F]'
                          : 'fill-transparent text-[#514238]/40'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-3">
            {coffee.has_voted ? (
              <div className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#D3B999] bg-[#F5EBDD] px-4 py-2 text-xs font-semibold text-[#38271D] whitespace-nowrap">
                <Check className="h-3.5 w-3.5 text-[#765239]" aria-hidden="true" />
                <span>Voted ({coffee.user_score ?? selectedScore}★)</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleVoteClick}
                disabled={isVoting}
                className="flex w-full cursor-pointer items-center justify-center rounded-lg bg-[#A8754F] px-4 py-2.5 text-xs font-semibold text-[#FFFFFF] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#8B6347] hover:shadow-[0_6px_16px_rgba(139,99,71,0.28)] active:translate-y-0 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#765239] disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap"
              >
                {isVoting ? 'Saving Vote...' : `Vote (${selectedScore}★)`}
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

interface CoffeeSteamProps {
  mode?: 'hot' | 'cold';
  variant?: 'card' | 'hero';
}

export function CoffeeSteam({ mode = 'hot', variant = 'card' }: CoffeeSteamProps) {
  if (mode === 'cold') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 top-1/4 overflow-hidden"
      >
        <span className="bb-chill-mist bb-chill-mist-1" />
        <span className="bb-chill-mist bb-chill-mist-2" />
      </div>
    );
  }

  const isHero = variant === 'hero';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 top-0 overflow-hidden ${
        isHero ? 'h-3/4' : 'h-2/3'
      }`}
    >
      <div
        className={`relative mx-auto h-full ${
          isHero ? 'w-3/4 opacity-80' : 'w-1/2 opacity-75 transition-opacity duration-500 group-hover:opacity-100'
        }`}
      >
        <svg
          viewBox="0 0 120 140"
          fill="none"
          className="bb-steam-wisp bb-steam-wisp-1 absolute bottom-2 left-[18%] h-[78%] w-10"
        >
          <path
            d="M20 132C12 108 28 92 21 68C14 44 29 28 19 6"
            stroke="#FAF4EC"
            strokeWidth={isHero ? '5' : '6'}
            strokeLinecap="round"
            strokeOpacity="0.48"
          />
        </svg>
        <svg
          viewBox="0 0 120 140"
          fill="none"
          className="bb-steam-wisp bb-steam-wisp-2 absolute bottom-4 left-[44%] h-[84%] w-12"
        >
          <path
            d="M24 134C32 106 14 86 25 60C34 38 17 20 26 4"
            stroke="#FAF4EC"
            strokeWidth={isHero ? '6' : '7'}
            strokeLinecap="round"
            strokeOpacity="0.54"
          />
        </svg>
        <svg
          viewBox="0 0 120 140"
          fill="none"
          className="bb-steam-wisp bb-steam-wisp-3 absolute bottom-1 right-[16%] h-[74%] w-10"
        >
          <path
            d="M18 132C10 108 26 88 18 64C12 42 26 24 18 6"
            stroke="#F5EBDD"
            strokeWidth={isHero ? '4.5' : '5.5'}
            strokeLinecap="round"
            strokeOpacity="0.42"
          />
        </svg>
      </div>
    </div>
  );
}

// High quality simulated Pokémon GO screenshots for instant testing and showcase demonstrations

export interface SampleScreenshot {
  id: string;
  title: string;
  category: 'account' | 'shiny_legendary' | 'high_cp' | 'search_filter' | 'special_bg' | 'shadow_hundo';
  dataUrl: string;
  previewUrl: string;
  details: {
    name?: string;
    cp?: number;
    isShiny?: boolean;
    isLegendary?: boolean;
    isShadow?: boolean;
    isHundo?: boolean;
    stardust?: number;
    pokeCoins?: number;
    trainerLevel?: number;
    searchQuery?: string;
    filterCount?: number;
    specialBackground?: string;
  };
}

// Generate realistic simulated SVG Pokémon GO screen cards
function createPokemonScreenSvg(options: {
  title: string;
  pokemonName?: string;
  cp?: number;
  isShiny?: boolean;
  isLegendary?: boolean;
  isShadow?: boolean;
  isHundo?: boolean;
  stardust?: number;
  pokeCoins?: number;
  trainerLevel?: number;
  searchFilter?: string;
  searchCount?: number;
  bgType?: 'legendary' | 'fire' | 'water' | 'psychic' | 'dark' | 'profile' | 'filter';
  specialBackground?: string;
}): string {
  const {
    title,
    pokemonName = 'Mewtwo',
    cp = 2948,
    isShiny = false,
    isLegendary = false,
    isShadow = false,
    isHundo = false,
    stardust = 6751876,
    pokeCoins = 142,
    trainerLevel = 50,
    searchFilter,
    searchCount,
    bgType = 'psychic',
    specialBackground,
  } = options;

  let bgGradient = 'linear-gradient(180deg, #1e1b4b 0%, #0f172a 100%)';
  if (bgType === 'fire') bgGradient = 'linear-gradient(180deg, #7c2d12 0%, #1e1b4b 100%)';
  if (bgType === 'water') bgGradient = 'linear-gradient(180deg, #0c4a6e 0%, #090d16 100%)';
  if (bgType === 'psychic') bgGradient = 'linear-gradient(180deg, #581c87 0%, #0f172a 100%)';
  if (bgType === 'profile') bgGradient = 'linear-gradient(180deg, #064e3b 0%, #022c22 100%)';
  if (bgType === 'filter') bgGradient = 'linear-gradient(180deg, #1e293b 0%, #0f172a 100%)';

  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280" viewBox="0 0 720 1280">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${bgType === 'profile' ? '#047857' : bgType === 'fire' ? '#c2410c' : bgType === 'water' ? '#0284c7' : '#7e22ce'}" />
      <stop offset="60%" stop-color="#0f172a" />
      <stop offset="100%" stop-color="#020617" />
    </linearGradient>
    <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fbbf24" />
      <stop offset="100%" stop-color="#d97706" />
    </linearGradient>
    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="8" result="blur" />
      <feComposite in="SourceGraphic" in2="blur" operator="over" />
    </filter>
  </defs>

  <!-- Phone Status Bar -->
  <rect width="720" height="1280" fill="url(#bgGrad)" />
  <rect width="720" height="50" fill="#000000" opacity="0.65" />
  <text x="40" y="32" font-family="-apple-system, BlinkMacSystemFont, sans-serif" font-size="22" font-weight="600" fill="#ffffff">9:41</text>
  <text x="640" y="32" font-family="-apple-system, BlinkMacSystemFont, sans-serif" font-size="20" font-weight="600" fill="#ffffff">100%</text>

  ${
    bgType === 'profile'
      ? `
    <!-- PROFILE OVERVIEW SCREEN -->
    <circle cx="360" cy="220" r="90" fill="#10b981" stroke="#34d399" stroke-width="6" />
    <text x="360" y="240" font-family="sans-serif" font-size="64" text-anchor="middle" fill="#ffffff">👤</text>
    <text x="360" y="350" font-family="sans-serif" font-size="36" font-weight="bold" text-anchor="middle" fill="#ffffff">Trainer AshKetchum99</text>
    
    <!-- LEVEL BADGE -->
    <rect x="260" y="380" width="200" height="60" rx="30" fill="url(#goldGrad)" />
    <text x="360" y="422" font-family="sans-serif" font-size="28" font-weight="900" text-anchor="middle" fill="#000000">LEVEL 50</text>
    
    <!-- STATS CARD -->
    <rect x="60" y="480" width="600" height="340" rx="24" fill="#1e293b" opacity="0.9" stroke="#334155" stroke-width="2" />
    
    <text x="100" y="540" font-family="sans-serif" font-size="24" fill="#94a3b8">Total XP</text>
    <text x="620" y="540" font-family="sans-serif" font-size="28" font-weight="bold" text-anchor="end" fill="#38bdf8">178,452,900 XP</text>
    
    <line x1="100" y1="580" x2="620" y2="580" stroke="#334155" stroke-width="1.5" />
    
    <text x="100" y="630" font-family="sans-serif" font-size="24" fill="#94a3b8">Stardust Balance</text>
    <text x="620" y="630" font-family="sans-serif" font-size="32" font-weight="bold" text-anchor="end" fill="#f43f5e">⭐ ${stardust.toLocaleString()}</text>
    
    <line x1="100" y1="670" x2="620" y2="670" stroke="#334155" stroke-width="1.5" />
    
    <text x="100" y="720" font-family="sans-serif" font-size="24" fill="#94a3b8">PokéCoins</text>
    <text x="620" y="720" font-family="sans-serif" font-size="32" font-weight="bold" text-anchor="end" fill="#eab308">🪙 ${pokeCoins.toLocaleString()}</text>
    
    <line x1="100" y1="760" x2="620" y2="760" stroke="#334155" stroke-width="1.5" />
    
    <text x="100" y="805" font-family="sans-serif" font-size="24" fill="#94a3b8">Total Catches / Medals</text>
    <text x="620" y="805" font-family="sans-serif" font-size="26" font-weight="bold" text-anchor="end" fill="#a855f7">142,890 Catches • 78 Medals</text>
  `
      : bgType === 'filter'
      ? `
    <!-- SEARCH / FILTER SCREEN -->
    <rect x="40" y="100" width="640" height="70" rx="35" fill="#334155" stroke="#64748b" stroke-width="2" />
    <text x="70" y="145" font-family="sans-serif" font-size="26" fill="#f8fafc">🔍 ${searchFilter || 'Shiny &amp; Legendary'}</text>
    
    <rect x="40" y="190" width="640" height="60" rx="12" fill="#1e293b" />
    <text x="60" y="230" font-family="sans-serif" font-size="24" font-weight="bold" fill="#38bdf8">${searchCount || 81} Pokémon Found</text>
    <text x="660" y="230" font-family="sans-serif" font-size="20" text-anchor="end" fill="#94a3b8">Filter: Exact Count Visible</text>
    
    <!-- MINI GRID SIMULATION -->
    <g transform="translate(40, 280)">
      <rect x="0" y="0" width="200" height="240" rx="16" fill="#1e293b" stroke="#f59e0b" stroke-width="2" />
      <text x="100" y="40" font-family="sans-serif" font-size="20" font-weight="bold" text-anchor="middle" fill="#fbbf24">CP 2948</text>
      <text x="100" y="140" font-family="sans-serif" font-size="50" text-anchor="middle">✨👑</text>
      <text x="100" y="200" font-family="sans-serif" font-size="18" font-weight="bold" text-anchor="middle" fill="#ffffff">Mewtwo</text>

      <rect x="220" y="0" width="200" height="240" rx="16" fill="#1e293b" stroke="#f59e0b" stroke-width="2" />
      <text x="320" y="40" font-family="sans-serif" font-size="20" font-weight="bold" text-anchor="middle" fill="#fbbf24">CP 2904</text>
      <text x="320" y="140" font-family="sans-serif" font-size="50" text-anchor="middle">✨👑</text>
      <text x="320" y="200" font-family="sans-serif" font-size="18" font-weight="bold" text-anchor="middle" fill="#ffffff">Groudon</text>

      <rect x="440" y="0" width="200" height="240" rx="16" fill="#1e293b" stroke="#f59e0b" stroke-width="2" />
      <text x="540" y="40" font-family="sans-serif" font-size="20" font-weight="bold" text-anchor="middle" fill="#fbbf24">CP 3832</text>
      <text x="540" y="140" font-family="sans-serif" font-size="50" text-anchor="middle">✨👑</text>
      <text x="540" y="200" font-family="sans-serif" font-size="18" font-weight="bold" text-anchor="middle" fill="#ffffff">Rayquaza</text>
    </g>
  `
      : `
    <!-- POKEMON DETAILS SCREEN -->
    <!-- CP DISPLAY -->
    <text x="360" y="180" font-family="sans-serif" font-size="52" font-weight="900" text-anchor="middle" fill="#ffffff" filter="url(#glow)">CP ${cp}</text>
    
    <!-- BADGES -->
    <g transform="translate(360, 240)">
      ${isShiny ? '<text x="-90" y="0" font-size="34" text-anchor="middle">✨</text>' : ''}
      ${isLegendary ? '<text x="0" y="0" font-size="34" text-anchor="middle">👑</text>' : ''}
      ${isShadow ? '<text x="80" y="0" font-size="34" text-anchor="middle">🌑</text>' : ''}
      ${isHundo ? '<text x="140" y="0" font-size="28" text-anchor="middle">💯 100%</text>' : ''}
    </g>

    <!-- POKEMON AVATAR ICON / SPECIAL BG -->
    ${
      specialBackground
        ? `
      <rect x="140" y="290" width="440" height="340" rx="30" fill="#38bdf8" opacity="0.25" stroke="#38bdf8" stroke-width="3" stroke-dasharray="6,6" />
      <text x="360" y="325" font-family="sans-serif" font-size="20" font-weight="bold" fill="#38bdf8" text-anchor="middle">🎨 ${specialBackground}</text>
    `
        : ''
    }
    <circle cx="360" cy="460" r="130" fill="#1e293b" opacity="0.75" stroke="${isShiny ? '#fbbf24' : '#64748b'}" stroke-width="4" />
    <text x="360" y="500" font-family="sans-serif" font-size="110" text-anchor="middle">
      ${pokemonName === 'Kyurem' ? '❄️' : pokemonName === 'Mewtwo' ? '🔮' : pokemonName === 'Rayquaza' ? '🐉' : pokemonName === 'Groudon' ? '🌋' : pokemonName === 'Excadrill' ? '⚔️' : '⚡'}
    </text>
    
    <!-- POKEMON NAME -->
    <text x="360" y="650" font-family="sans-serif" font-size="44" font-weight="900" text-anchor="middle" fill="#ffffff">${pokemonName} ${isShiny ? '✨' : ''}</text>
    
    <!-- STARDUST & CANDY BAR -->
    <rect x="80" y="720" width="560" height="110" rx="20" fill="#0f172a" stroke="#334155" stroke-width="2" />
    
    <text x="140" y="770" font-family="sans-serif" font-size="20" fill="#94a3b8">STARDUST</text>
    <text x="140" y="805" font-family="sans-serif" font-size="28" font-weight="bold" fill="#f43f5e">⭐ ${stardust.toLocaleString()}</text>
    
    <line x1="360" y1="735" x2="360" y2="815" stroke="#334155" stroke-width="2" />
    
    <text x="440" y="770" font-family="sans-serif" font-size="20" fill="#94a3b8">POKÉCOINS</text>
    <text x="440" y="805" font-family="sans-serif" font-size="28" font-weight="bold" fill="#eab308">🪙 ${pokeCoins.toLocaleString()}</text>

    <!-- MOVES / IV HIGHLIGHTS -->
    <rect x="80" y="860" width="560" height="240" rx="20" fill="#1e293b" stroke="#334155" stroke-width="1.5" />
    <text x="120" y="910" font-family="sans-serif" font-size="22" font-weight="bold" fill="#94a3b8">TYPE &amp; ATTRIBUTES</text>
    <text x="120" y="955" font-family="sans-serif" font-size="26" font-weight="bold" fill="#ffffff">• ${isLegendary ? 'Legendary Pokémon' : 'Powerhouse Pokémon'}</text>
    <text x="120" y="1000" font-family="sans-serif" font-size="26" font-weight="bold" fill="#ffffff">• ${isShiny ? 'Verified Shiny Asset ✨' : 'Standard Edition'}</text>
    <text x="120" y="1045" font-family="sans-serif" font-size="26" font-weight="bold" fill="#ffffff">${isHundo ? '• 4★ / 100% IV (15/15/15) 💯' : specialBackground ? `• ${specialBackground} 🎨` : '• Commercial Grade Specimen'}</text>
  `
  }

  <!-- BOT SIGNATURE OVERLAY (BOTTOM) -->
  <rect x="0" y="1210" width="720" height="70" fill="#000000" opacity="0.8" />
  <text x="360" y="1252" font-family="sans-serif" font-size="20" font-weight="bold" fill="#38bdf8" text-anchor="middle">⚡ X-VERSE NITRO v.04 • VERIFIED VISIBLE EVIDENCE</text>
</svg>
  `.trim();

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const SAMPLE_SCREENSHOTS: SampleScreenshot[] = [
  {
    id: 'sample-1',
    title: 'Trainer Profile Level 50 & 6.75M Stardust',
    category: 'account',
    dataUrl: createPokemonScreenSvg({
      title: 'Profile Level 50',
      bgType: 'profile',
      trainerLevel: 50,
      stardust: 6751876,
      pokeCoins: 142,
    }),
    previewUrl: createPokemonScreenSvg({
      title: 'Profile Level 50',
      bgType: 'profile',
      trainerLevel: 50,
      stardust: 6751876,
      pokeCoins: 142,
    }),
    details: {
      trainerLevel: 50,
      stardust: 6751876,
      pokeCoins: 142,
    },
  },
  {
    id: 'sample-2',
    title: 'Shiny Mewtwo CP 2948 (Shiny Legendary ✨👑)',
    category: 'shiny_legendary',
    dataUrl: createPokemonScreenSvg({
      title: 'Shiny Mewtwo',
      pokemonName: 'Mewtwo',
      cp: 2948,
      isShiny: true,
      isLegendary: true,
      bgType: 'psychic',
      stardust: 6751876,
      pokeCoins: 142,
    }),
    previewUrl: createPokemonScreenSvg({
      title: 'Shiny Mewtwo',
      pokemonName: 'Mewtwo',
      cp: 2948,
      isShiny: true,
      isLegendary: true,
      bgType: 'psychic',
      stardust: 6751876,
      pokeCoins: 142,
    }),
    details: {
      name: 'Mewtwo',
      cp: 2948,
      isShiny: true,
      isLegendary: true,
    },
  },
  {
    id: 'sample-3',
    title: 'Kyurem CP 5190 (Special Winter Background 🎨)',
    category: 'special_bg',
    dataUrl: createPokemonScreenSvg({
      title: 'Kyurem High CP',
      pokemonName: 'Kyurem',
      cp: 5190,
      isShiny: true,
      isLegendary: true,
      specialBackground: 'Special Winter Background',
      bgType: 'water',
      stardust: 6751876,
      pokeCoins: 142,
    }),
    previewUrl: createPokemonScreenSvg({
      title: 'Kyurem High CP',
      pokemonName: 'Kyurem',
      cp: 5190,
      isShiny: true,
      isLegendary: true,
      specialBackground: 'Special Winter Background',
      bgType: 'water',
      stardust: 6751876,
      pokeCoins: 142,
    }),
    details: {
      name: 'Kyurem',
      cp: 5190,
      isShiny: true,
      isLegendary: true,
      specialBackground: 'Special Winter Background',
    },
  },
  {
    id: 'sample-4',
    title: 'Shiny Groudon CP 2904 (Shiny Legendary ✨👑)',
    category: 'shiny_legendary',
    dataUrl: createPokemonScreenSvg({
      title: 'Shiny Groudon',
      pokemonName: 'Groudon',
      cp: 2904,
      isShiny: true,
      isLegendary: true,
      bgType: 'fire',
      stardust: 6751876,
      pokeCoins: 142,
    }),
    previewUrl: createPokemonScreenSvg({
      title: 'Shiny Groudon',
      pokemonName: 'Groudon',
      cp: 2904,
      isShiny: true,
      isLegendary: true,
      bgType: 'fire',
      stardust: 6751876,
      pokeCoins: 142,
    }),
    details: {
      name: 'Groudon',
      cp: 2904,
      isShiny: true,
      isLegendary: true,
    },
  },
  {
    id: 'sample-5',
    title: 'Excadrill CP 3220 (High CP Attacker ⚡)',
    category: 'high_cp',
    dataUrl: createPokemonScreenSvg({
      title: 'Excadrill Powerhouse',
      pokemonName: 'Excadrill',
      cp: 3220,
      isShiny: false,
      isLegendary: false,
      bgType: 'fire',
      stardust: 6751876,
      pokeCoins: 142,
    }),
    previewUrl: createPokemonScreenSvg({
      title: 'Excadrill Powerhouse',
      pokemonName: 'Excadrill',
      cp: 3220,
      isShiny: false,
      isLegendary: false,
      bgType: 'fire',
      stardust: 6751876,
      pokeCoins: 142,
    }),
    details: {
      name: 'Excadrill',
      cp: 3220,
      isShiny: false,
      isLegendary: false,
    },
  },
  {
    id: 'sample-6',
    title: 'Rayquaza 100% IV Hundo CP 3832 (✨👑💯 Shundo)',
    category: 'shadow_hundo',
    dataUrl: createPokemonScreenSvg({
      title: 'Shundo Rayquaza',
      pokemonName: 'Rayquaza',
      cp: 3832,
      isShiny: true,
      isLegendary: true,
      isHundo: true,
      bgType: 'psychic',
      stardust: 6751876,
      pokeCoins: 142,
    }),
    previewUrl: createPokemonScreenSvg({
      title: 'Shundo Rayquaza',
      pokemonName: 'Rayquaza',
      cp: 3832,
      isShiny: true,
      isLegendary: true,
      isHundo: true,
      bgType: 'psychic',
      stardust: 6751876,
      pokeCoins: 142,
    }),
    details: {
      name: 'Rayquaza',
      cp: 3832,
      isShiny: true,
      isLegendary: true,
      isHundo: true,
    },
  },
  {
    id: 'sample-7',
    title: 'Search Filter "Shiny + Legendary" (81 Results)',
    category: 'search_filter',
    dataUrl: createPokemonScreenSvg({
      title: 'Shiny + Legendary Filter',
      bgType: 'filter',
      searchFilter: 'Shiny &amp; Legendary',
      searchCount: 81,
    }),
    previewUrl: createPokemonScreenSvg({
      title: 'Shiny + Legendary Filter',
      bgType: 'filter',
      searchFilter: 'Shiny &amp; Legendary',
      searchCount: 81,
    }),
    details: {
      searchQuery: 'Shiny + Legendary',
      filterCount: 81,
    },
  },
  {
    id: 'sample-8',
    title: 'Search Filter "Year 2020" (183 Results)',
    category: 'search_filter',
    dataUrl: createPokemonScreenSvg({
      title: 'Year 2020 Filter',
      bgType: 'filter',
      searchFilter: 'Year 2020',
      searchCount: 183,
    }),
    previewUrl: createPokemonScreenSvg({
      title: 'Year 2020 Filter',
      bgType: 'filter',
      searchFilter: 'Year 2020',
      searchCount: 183,
    }),
    details: {
      searchQuery: 'Year 2020',
      filterCount: 183,
    },
  },
  {
    id: 'sample-9',
    title: 'Kyogre Primal Reversion CP 4652 (✨ 4,000+ CP)',
    category: 'high_cp',
    dataUrl: createPokemonScreenSvg({
      title: 'Primal Kyogre',
      pokemonName: 'Kyogre',
      cp: 4652,
      isShiny: true,
      isLegendary: true,
      bgType: 'water',
    }),
    previewUrl: createPokemonScreenSvg({
      title: 'Primal Kyogre',
      pokemonName: 'Kyogre',
      cp: 4652,
      isShiny: true,
      isLegendary: true,
      bgType: 'water',
    }),
    details: {
      name: 'Kyogre',
      cp: 4652,
      isShiny: true,
      isLegendary: true,
    },
  },
  {
    id: 'sample-10',
    title: 'Groudon Primal Reversion CP 4652 (✨ 4,000+ CP)',
    category: 'high_cp',
    dataUrl: createPokemonScreenSvg({
      title: 'Primal Groudon',
      pokemonName: 'Groudon',
      cp: 4652,
      isShiny: true,
      isLegendary: true,
      bgType: 'fire',
    }),
    previewUrl: createPokemonScreenSvg({
      title: 'Primal Groudon',
      pokemonName: 'Groudon',
      cp: 4652,
      isShiny: true,
      isLegendary: true,
      bgType: 'fire',
    }),
    details: {
      name: 'Groudon',
      cp: 4652,
      isShiny: true,
      isLegendary: true,
    },
  },
  {
    id: 'sample-11',
    title: 'Dialga Origin Forme CP 4038 (Roar of Time)',
    category: 'high_cp',
    dataUrl: createPokemonScreenSvg({
      title: 'Origin Dialga',
      pokemonName: 'Dialga (Origin)',
      cp: 4038,
      isShiny: false,
      isLegendary: true,
      bgType: 'legendary',
    }),
    previewUrl: createPokemonScreenSvg({
      title: 'Origin Dialga',
      pokemonName: 'Dialga (Origin)',
      cp: 4038,
      isShiny: false,
      isLegendary: true,
      bgType: 'legendary',
    }),
    details: {
      name: 'Dialga (Origin)',
      cp: 4038,
      isLegendary: true,
    },
  },
  {
    id: 'sample-12',
    title: 'Palkia Origin Forme CP 4038 (Spacial Rend)',
    category: 'high_cp',
    dataUrl: createPokemonScreenSvg({
      title: 'Origin Palkia',
      pokemonName: 'Palkia (Origin)',
      cp: 4038,
      isShiny: true,
      isLegendary: true,
      bgType: 'water',
    }),
    previewUrl: createPokemonScreenSvg({
      title: 'Origin Palkia',
      pokemonName: 'Palkia (Origin)',
      cp: 4038,
      isShiny: true,
      isLegendary: true,
      bgType: 'water',
    }),
    details: {
      name: 'Palkia (Origin)',
      cp: 4038,
      isShiny: true,
      isLegendary: true,
    },
  },
  {
    id: 'sample-13',
    title: 'Shiny Lucario CP 2703 (Mega Energy 300)',
    category: 'shiny_legendary',
    dataUrl: createPokemonScreenSvg({
      title: 'Shiny Lucario',
      pokemonName: 'Lucario',
      cp: 2703,
      isShiny: true,
      bgType: 'psychic',
    }),
    previewUrl: createPokemonScreenSvg({
      title: 'Shiny Lucario',
      pokemonName: 'Lucario',
      cp: 2703,
      isShiny: true,
      bgType: 'psychic',
    }),
    details: {
      name: 'Lucario',
      cp: 2703,
      isShiny: true,
    },
  },
  {
    id: 'sample-14',
    title: 'Shiny Charizard CP 2888 (100% IV Hundo)',
    category: 'shadow_hundo',
    dataUrl: createPokemonScreenSvg({
      title: 'Shundo Charizard',
      pokemonName: 'Charizard',
      cp: 2888,
      isShiny: true,
      isHundo: true,
      bgType: 'fire',
    }),
    previewUrl: createPokemonScreenSvg({
      title: 'Shundo Charizard',
      pokemonName: 'Charizard',
      cp: 2888,
      isShiny: true,
      isHundo: true,
      bgType: 'fire',
    }),
    details: {
      name: 'Charizard',
      cp: 2888,
      isShiny: true,
      isHundo: true,
    },
  },
  {
    id: 'sample-15',
    title: 'Necrozma Dawn Wings CP 4100 (Sendai Location BG)',
    category: 'special_bg',
    dataUrl: createPokemonScreenSvg({
      title: 'Dawn Wings Necrozma',
      pokemonName: 'Necrozma',
      cp: 4100,
      isLegendary: true,
      specialBackground: 'Sendai 2024 Event BG',
      bgType: 'psychic',
    }),
    previewUrl: createPokemonScreenSvg({
      title: 'Dawn Wings Necrozma',
      pokemonName: 'Necrozma',
      cp: 4100,
      isLegendary: true,
      specialBackground: 'Sendai 2024 Event BG',
      bgType: 'psychic',
    }),
    details: {
      name: 'Necrozma',
      cp: 4100,
      isLegendary: true,
      specialBackground: 'Sendai 2024 Event BG',
    },
  },
  {
    id: 'sample-16',
    title: 'Solgaleo Special Background CP 3980',
    category: 'special_bg',
    dataUrl: createPokemonScreenSvg({
      title: 'Sun Solgaleo',
      pokemonName: 'Solgaleo',
      cp: 3980,
      isLegendary: true,
      specialBackground: 'Madrid 2024 Event BG',
      bgType: 'fire',
    }),
    previewUrl: createPokemonScreenSvg({
      title: 'Sun Solgaleo',
      pokemonName: 'Solgaleo',
      cp: 3980,
      isLegendary: true,
      specialBackground: 'Madrid 2024 Event BG',
      bgType: 'fire',
    }),
    details: {
      name: 'Solgaleo',
      cp: 3980,
      isLegendary: true,
      specialBackground: 'Madrid 2024 Event BG',
    },
  },
  {
    id: 'sample-17',
    title: 'Shadow Shiny Mewtwo CP 3580 (Shadow Aura)',
    category: 'shadow_hundo',
    dataUrl: createPokemonScreenSvg({
      title: 'Shadow Shiny Mewtwo',
      pokemonName: 'Mewtwo',
      cp: 3580,
      isShiny: true,
      isLegendary: true,
      isShadow: true,
      bgType: 'dark',
    }),
    previewUrl: createPokemonScreenSvg({
      title: 'Shadow Shiny Mewtwo',
      pokemonName: 'Mewtwo',
      cp: 3580,
      isShiny: true,
      isLegendary: true,
      isShadow: true,
      bgType: 'dark',
    }),
    details: {
      name: 'Mewtwo',
      cp: 3580,
      isShiny: true,
      isLegendary: true,
      isShadow: true,
    },
  },
  {
    id: 'sample-18',
    title: 'Shiny Metagross CP 3782 (Meteor Mash Elite TM)',
    category: 'shiny_legendary',
    dataUrl: createPokemonScreenSvg({
      title: 'Shiny Metagross',
      pokemonName: 'Metagross',
      cp: 3782,
      isShiny: true,
      bgType: 'psychic',
    }),
    previewUrl: createPokemonScreenSvg({
      title: 'Shiny Metagross',
      pokemonName: 'Metagross',
      cp: 3782,
      isShiny: true,
      bgType: 'psychic',
    }),
    details: {
      name: 'Metagross',
      cp: 3782,
      isShiny: true,
    },
  },
  {
    id: 'sample-19',
    title: 'Search Filter "4* & Shiny" (42 Shundos)',
    category: 'search_filter',
    dataUrl: createPokemonScreenSvg({
      title: '4* &amp; Shiny Filter',
      bgType: 'filter',
      searchFilter: '4* &amp; Shiny',
      searchCount: 42,
    }),
    previewUrl: createPokemonScreenSvg({
      title: '4* &amp; Shiny Filter',
      bgType: 'filter',
      searchFilter: '4* &amp; Shiny',
      searchCount: 42,
    }),
    details: {
      searchQuery: '4* & Shiny',
      filterCount: 42,
    },
  },
  {
    id: 'sample-20',
    title: 'Trainer Profile Badges (98 Gold / 42 Platinum)',
    category: 'account',
    dataUrl: createPokemonScreenSvg({
      title: 'Platinum Medals Overview',
      bgType: 'profile',
      trainerLevel: 50,
      stardust: 6751876,
      pokeCoins: 142,
    }),
    previewUrl: createPokemonScreenSvg({
      title: 'Platinum Medals Overview',
      bgType: 'profile',
      trainerLevel: 50,
      stardust: 6751876,
      pokeCoins: 142,
    }),
    details: {
      trainerLevel: 50,
      stardust: 6751876,
      pokeCoins: 142,
    },
  },
];

export function get20SampleScreenshots(): string[] {
  return SAMPLE_SCREENSHOTS.slice(0, 20).map((s) => s.dataUrl);
}

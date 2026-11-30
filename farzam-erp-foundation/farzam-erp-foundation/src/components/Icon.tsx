import React from 'react';

/**
 * Self-hosted Inline SVG Icon Sprite System.
 * Replaces Google Material Symbols icon-font ligatures with zero-FOUT, crisp 24x24 vector paths.
 */

export type IconName =
  | 'grid'
  | 'sparkles'
  | 'receipt'
  | 'cart'
  | 'users'
  | 'box'
  | 'handshake'
  | 'wallet'
  | 'coins'
  | 'book'
  | 'percent'
  | 'chart'
  | 'settings'
  | 'layers'
  | 'search'
  | 'bell'
  | 'plus'
  | 'menu'
  | 'close'
  | 'chevron-right'
  | 'chevron-left'
  | 'chevron-down'
  | 'arrow-left'
  | 'bank'
  | 'atm'
  | 'arrow-down-left'
  | 'arrow-up-right'
  | 'trending-up'
  | 'calendar'
  | 'building'
  | 'refresh'
  | 'shield'
  | 'sun'
  | 'moon'
  | 'globe'
  | 'download'
  | 'columns'
  | 'check'
  | 'alert'
  | 'info'
  | 'eye'
  | 'edit'
  | 'clock'
  | 'filter'
  | 'sort';

const ICON_PATHS: Record<IconName, string> = {
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z',
  sparkles: 'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3zM19 16l.9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9L19 16z',
  receipt: 'M4 3h16v18l-3-2-3 2-2-2-2 2-3-2-3 2V3zm4 5h8M8 12h8M8 16h5',
  cart: 'M6 6h15l-1.5 9h-12L5 3H2m7 17a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm9 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
  users: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2m8-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm14 10v-2a4 4 0 0 0-3-3.87m-4-12a4 4 0 0 1 0 7.75',
  box: 'M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16zM3.3 7L12 12l8.7-5M12 22V12',
  handshake: 'M11 17l-2 2-5-5 4-4 3 3 4-4 5 5-5 5-4-2z',
  wallet: 'M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2zm-3 7h2M4 7V5a2 2 0 0 1 2-2h11',
  coins: 'M9 12c4.4 0 8-1.3 8-3s-3.6-3-8-3-8 1.3-8 3 3.6 3 8 3zm-8 0v4c0 1.7 3.6 3 8 3s8-1.3 8-3v-4',
  book: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20M4 19.5V5A2.5 2.5 0 0 1 6.5 2.5H20v19H6.5A2.5 2.5 0 0 1 4 19.5z',
  percent: 'M19 5L5 19M7.5 9.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm9 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  chart: 'M4 19h16M7 15v-5m5 5V7m5 8v-3',
  settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm7.4-2.2a7.7 7.7 0 0 0 0-1.6l2-1.5-2-3.4-2.4.8a7.4 7.4 0 0 0-1.4-.8L15 3h-6l-.6 2.5a7.4 7.4 0 0 0-1.4.8l-2.4-.8-2 3.4 2 1.5a7.7 7.7 0 0 0 0 1.6l-2 1.5 2 3.4 2.4-.8c.4.3.9.6 1.4.8L9 21h6l.6-2.5c.5-.2 1-.5 1.4-.8l2.4.8 2-3.4-2-1.5z',
  layers: 'M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5',
  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zm10 2l-4.35-4.35',
  bell: 'M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9m-4.27 13a2 2 0 0 1-3.46 0',
  plus: 'M12 5v14M5 12h14',
  menu: 'M3 6h18M3 12h18M3 18h18',
  close: 'M18 6L6 18M6 6l12 12',
  'chevron-right': 'M9 18l6-6-6-6',
  'chevron-left': 'M15 18l-6-6 6-6',
  'chevron-down': 'M6 9l6 6 6-6',
  'arrow-left': 'M19 12H5m6 6l-6-6 6-6',
  bank: 'M3 10h18M5 10v8m5-8v8m4-8v8m5-8v8M2 18h20M12 3l10 5H2l10-5z',
  atm: 'M2 7h20v10H2V7zm4 5h4m6 0h2',
  'arrow-down-left': 'M17 7L7 17m0-8v8h8',
  'arrow-up-right': 'M7 17L17 7m-8 0h8v8',
  'trending-up': 'M22 7l-8.5 8.5-5-5L2 17m14-10h6v6',
  calendar: 'M19 4H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zM16 2v4M8 2v4M3 10h18',
  building: 'M4 21V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v16M9 7h1m4 0h1M9 11h1m4 0h1M9 15h1m4 0h1M2 21h20',
  refresh: 'M21 12a9 9 0 1 1-2.64-6.36L21 8m0-5v5h-5',
  shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  sun: 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0-15v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41',
  moon: 'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z',
  globe: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z',
  download: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4m4-5l5 5 5-5m-5 5V3',
  columns: 'M12 3v18M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5z',
  check: 'M20 6L9 17l-5-5',
  alert: 'M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0zM12 9v4m0 4h.01',
  info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zm0-10v4m0-8h.01',
  eye: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zm11 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  edit: 'M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7m-2.5-8.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z',
  clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zm0-14v4l3 2',
  filter: 'M22 3H2l8 9.46V19l4 2v-8.54L22 3z',
  sort: 'M7 15l5 5 5-5M7 9l5-5 5 5',
};

export const IconSprite: React.FC = () => (
  <svg aria-hidden="true" className="hidden" width="0" height="0">
    <defs>
      {(Object.entries(ICON_PATHS) as [IconName, string][]).map(([name, d]) => (
        <symbol key={name} id={`farzam-icon-${name}`} viewBox="0 0 24 24">
          <path
            d={d}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.85"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </symbol>
      ))}
    </defs>
  </svg>
);

export interface IconProps {
  name: IconName;
  size?: number;
  className?: string;
}

export const Icon: React.FC<IconProps> = ({ name, size = 18, className = '' }) => (
  <svg
    width={size}
    height={size}
    className={`shrink-0 inline-block ${className}`}
    aria-hidden="true"
    focusable="false"
  >
    <use href={`#farzam-icon-${name}`} />
  </svg>
);

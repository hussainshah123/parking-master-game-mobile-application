export type ThemeId = 'city' | 'night' | 'rain' | 'snow' | 'beach';

export interface Theme {
  id: ThemeId;
  name: string;
  emoji: string;
  bg: string;
  bgAccent: string;
  board: string;
  boardLine: string;
  card: string;
  text: string;
  textDim: string;
  accent: string;
  accentDark: string;
  gold: string;
  danger: string;
}

export const THEMES: Record<ThemeId, Theme> = {
  city: {
    id: 'city',
    name: 'City',
    emoji: '🏙',
    bg: '#1b2440',
    bgAccent: '#243158',
    board: '#39404d',
    boardLine: '#4a5261',
    card: '#243158',
    text: '#ffffff',
    textDim: '#9aa7cc',
    accent: '#ffb300',
    accentDark: '#e09500',
    gold: '#ffd54f',
    danger: '#ff5252',
  },
  night: {
    id: 'night',
    name: 'Night',
    emoji: '🌃',
    bg: '#0d0f1f',
    bgAccent: '#161a33',
    board: '#22243a',
    boardLine: '#333652',
    card: '#161a33',
    text: '#e8eaff',
    textDim: '#7d84b0',
    accent: '#7c6bff',
    accentDark: '#5e4fd6',
    gold: '#ffd54f',
    danger: '#ff5c7a',
  },
  rain: {
    id: 'rain',
    name: 'Rain',
    emoji: '🌧',
    bg: '#1c2a33',
    bgAccent: '#253844',
    board: '#31434e',
    boardLine: '#41565f',
    card: '#253844',
    text: '#eaf6fb',
    textDim: '#8fb0bd',
    accent: '#29b6f6',
    accentDark: '#1690c9',
    gold: '#ffd54f',
    danger: '#ff6e6e',
  },
  snow: {
    id: 'snow',
    name: 'Snow',
    emoji: '❄️',
    bg: '#2b3a55',
    bgAccent: '#38496a',
    board: '#8795ad',
    boardLine: '#9aa8c0',
    card: '#38496a',
    text: '#ffffff',
    textDim: '#b9c6e0',
    accent: '#4fc3f7',
    accentDark: '#2fa3d9',
    gold: '#ffd54f',
    danger: '#ff6e6e',
  },
  beach: {
    id: 'beach',
    name: 'Beach',
    emoji: '🏖',
    bg: '#0f4c5c',
    bgAccent: '#156678',
    board: '#c2a25f',
    boardLine: '#d1b475',
    card: '#156678',
    text: '#fdf6e3',
    textDim: '#a8cdd6',
    accent: '#ff9f1c',
    accentDark: '#e0860a',
    gold: '#ffd54f',
    danger: '#ff6b6b',
  },
};

export const CAR_COLORS: Record<string, { body: string; dark: string; label: string }> = {
  blue: { body: '#3d7bfd', dark: '#2557c9', label: 'Blue' },
  green: { body: '#37c871', dark: '#219a52', label: 'Green' },
  red: { body: '#f4483a', dark: '#c22c20', label: 'Red' },
  yellow: { body: '#f7b731', dark: '#d1961a', label: 'Yellow' },
  purple: { body: '#a55eea', dark: '#7f3fc4', label: 'Purple' },
  orange: { body: '#fd7f2c', dark: '#d4620f', label: 'Orange' },
};

export const OBSTACLE_EMOJI: Record<string, string> = {
  barrier: '🚧',
  tree: '🪴',
  pole: '🗿',
  truck: '🚛',
};

export interface Skin {
  id: string;
  name: string;
  emoji: string;
  price: number;
}

export const SKINS: Skin[] = [
  { id: 'classic', name: 'Classic', emoji: '🚗', price: 0 },
  { id: 'taxi', name: 'Taxi', emoji: '🚕', price: 100 },
  { id: 'suv', name: 'SUV', emoji: '🚙', price: 150 },
  { id: 'sports', name: 'Sports', emoji: '🏎', price: 300 },
  { id: 'police', name: 'Police', emoji: '🚓', price: 500 },
  { id: 'ambulance', name: 'Ambulance', emoji: '🚑', price: 750 },
];

export const HINT_COST = 15;

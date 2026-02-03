import { atom } from 'jotai';
import { atomWithStorage } from 'jotai/utils';
import { IThemeRGB } from '../types';

/**
 * Atom for theme mode - LOCKED to 'light'
 * No localStorage persistence - always light on every launch
 * This prevents theme issues when users have dark mode preferences in their browser
 */
export const themeModeAtom = atom<string>('light');

/**
 * Atom for storing custom theme colors in localStorage
 * Key: 'theme-colors'
 */
export const themeColorsAtom = atomWithStorage<IThemeRGB | undefined>(
  'theme-colors',
  undefined,
  undefined,
  {
    getOnInit: true,
  },
);

/**
 * Atom for storing the theme name in localStorage
 * Key: 'theme-name'
 */
export const themeNameAtom = atomWithStorage<string | undefined>(
  'theme-name',
  undefined,
  undefined,
  {
    getOnInit: true,
  },
);

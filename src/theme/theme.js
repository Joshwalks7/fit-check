import { createContext, useContext } from 'react'
import { StyleSheet } from 'react-native'

const basePalettes = {
  light: {
    background: '#fbfafc',
    surface: '#ffffff',
    surfaceAlt: '#f2eff6',
    text: '#19171d',
    textSecondary: '#3e3944',
    muted: '#756e7d',
    border: '#e7e2eb',
    white: '#ffffff',
    danger: '#c0392b',
    dangerSoft: '#fdecea',
    warning: '#a54824',
    warningMuted: '#9c684e',
    warningSoft: '#fff0e8',
    overlay: '#19171d99',
    shadow: '#2d1b6e',
  },
  dark: {
    background: '#121015',
    surface: '#1d1a22',
    surfaceAlt: '#26222c',
    text: '#f2eff6',
    textSecondary: '#d3ccdc',
    muted: '#a39cab',
    border: '#34303a',
    white: '#ffffff',
    danger: '#ff6b5e',
    dangerSoft: '#3a1f1d',
    warning: '#f0a27a',
    warningMuted: '#d8a98f',
    warningSoft: '#3a2a22',
    overlay: '#000000b3',
    shadow: '#000000',
  },
}

const accentPalettes = {
  purple: {
    label: 'Purple',
    light: { accent: '#7651e8', accentStrong: '#5d3bbd', accentSoft: '#eee9ff', accentBorder: '#d8cdfb', onAccent: '#ffffff' },
    dark: { accent: '#8b6cf0', accentStrong: '#c4b2ff', accentSoft: '#2a2340', accentBorder: '#4a3d75', onAccent: '#ffffff' },
  },
  red: {
    label: 'Red',
    light: { accent: '#d43f3f', accentStrong: '#a62d2d', accentSoft: '#fdecec', accentBorder: '#f5c6c6', onAccent: '#ffffff' },
    dark: { accent: '#e05252', accentStrong: '#ffb3b0', accentSoft: '#3b1f22', accentBorder: '#6e3035', onAccent: '#ffffff' },
  },
  yellow: {
    label: 'Yellow',
    light: { accent: '#e0a800', accentStrong: '#8a6400', accentSoft: '#fff6d6', accentBorder: '#f5e09a', onAccent: '#19171d' },
    dark: { accent: '#f2c230', accentStrong: '#ffe08a', accentSoft: '#3a321a', accentBorder: '#6b5a20', onAccent: '#19171d' },
  },
  blue: {
    label: 'Blue',
    light: { accent: '#2f6fde', accentStrong: '#1f4fa8', accentSoft: '#e8f0ff', accentBorder: '#c4d6fb', onAccent: '#ffffff' },
    dark: { accent: '#4a7fe6', accentStrong: '#b3ccff', accentSoft: '#1c2740', accentBorder: '#34508a', onAccent: '#ffffff' },
  },
  orange: {
    label: 'Orange',
    light: { accent: '#d9681f', accentStrong: '#a34d14', accentSoft: '#fff0e6', accentBorder: '#f8d2b8', onAccent: '#ffffff' },
    dark: { accent: '#e07a35', accentStrong: '#ffc8a3', accentSoft: '#3a2619', accentBorder: '#7a4626', onAccent: '#ffffff' },
  },
  green: {
    label: 'Green',
    light: { accent: '#2a8c52', accentStrong: '#1f6f40', accentSoft: '#e6f6ec', accentBorder: '#bfe6cd', onAccent: '#ffffff' },
    dark: { accent: '#3aa46a', accentStrong: '#a8e6c0', accentSoft: '#1a3325', accentBorder: '#2f6a49', onAccent: '#ffffff' },
  },
}

export const THEME_MODES = ['light', 'dark']
export const ACCENT_COLORS = Object.keys(accentPalettes)
export const DEFAULT_ACCENT = 'purple'

export function getAccentOptions(mode = currentMode) {
  return ACCENT_COLORS.map((key) => ({ key, label: accentPalettes[key].label, swatch: accentPalettes[key][mode].accent }))
}

let currentMode = 'light'
let currentAccent = DEFAULT_ACCENT
const resolvedPalettes = {}

function themeKey() {
  return `${currentMode}:${currentAccent}`
}

function activePalette() {
  const key = themeKey()
  if (!resolvedPalettes[key]) {
    resolvedPalettes[key] = { ...basePalettes[currentMode], ...accentPalettes[currentAccent][currentMode] }
  }
  return resolvedPalettes[key]
}

export function getThemeMode() {
  return currentMode
}

export function setThemeMode(mode) {
  currentMode = basePalettes[mode] ? mode : 'light'
}

export function getAccentColor() {
  return currentAccent
}

export function setAccentColor(accent) {
  currentAccent = accentPalettes[accent] ? accent : DEFAULT_ACCENT
}

export const colors = new Proxy({}, {
  get: (_target, key) => activePalette()[key],
})

export function createThemedStyles(factory) {
  const sheets = {}
  return new Proxy({}, {
    get(_target, key) {
      const theme = themeKey()
      if (!sheets[theme]) sheets[theme] = StyleSheet.create(factory(activePalette()))
      return sheets[theme][key]
    },
  })
}

export const ThemeContext = createContext({
  mode: 'light',
  setMode: () => {},
  accent: DEFAULT_ACCENT,
  setAccent: () => {},
})

export function useTheme() {
  return useContext(ThemeContext)
}

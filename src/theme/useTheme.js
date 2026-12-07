import { useSyncExternalStore } from 'react'
import { getPalette, getSnapshot, getTheme, subscribe } from './theme.js'

/** Current appearance ('dark' | 'light'). */
export const useTheme = () => useSyncExternalStore(subscribe, getTheme, () => 'dark')
/** Current visual theme ('studio' | 'warm'). */
export const usePalette = () => useSyncExternalStore(subscribe, getPalette, () => 'studio')
/** Changes whenever either choice changes — e.g. to re-read colours for a canvas. */
export const useThemeKey = () => useSyncExternalStore(subscribe, getSnapshot, () => 'studio:dark')

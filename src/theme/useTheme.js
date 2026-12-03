import { useSyncExternalStore } from 'react'
import { getTheme, subscribe } from './theme.js'

/** Current theme ('dark' | 'light'), re-rendering only when it changes. */
export const useTheme = () => useSyncExternalStore(subscribe, getTheme, () => 'dark')

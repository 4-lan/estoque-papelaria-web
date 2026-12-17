import { createContext } from 'react'

import type {
  ThemeContextData,
} from '../types/theme'

export const ThemeContext =
  createContext<ThemeContextData | undefined>(
    undefined,
  )
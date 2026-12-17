import {
  useEffect,
  useState,
} from 'react'

import type { ReactNode } from 'react'

import { ThemeContext } from './ThemeContext'

import type { Theme } from '../types/theme'

interface ThemeProviderProps {
  children: ReactNode
}

const THEME_STORAGE_KEY =
  'papelaria-theme'

function obterTemaInicial(): Theme {
  try {
    const temaSalvo =
      localStorage.getItem(
        THEME_STORAGE_KEY,
      )

    if (
      temaSalvo === 'light' ||
      temaSalvo === 'dark'
    ) {
      return temaSalvo
    }
  } catch {
    // A aplicação continua funcionando
    // caso o armazenamento esteja indisponível.
  }

  return 'light'
}

function ThemeProvider({
  children,
}: ThemeProviderProps) {
  const [theme, setTheme] =
    useState<Theme>(obterTemaInicial)

  const isDark = theme === 'dark'

  useEffect(() => {
    document.documentElement.classList.toggle(
      'dark',
      isDark,
    )

    document.documentElement.style.colorScheme =
      theme

    try {
      localStorage.setItem(
        THEME_STORAGE_KEY,
        theme,
      )
    } catch {
      // O tema continua funcionando
      // mesmo sem persistência.
    }
  }, [theme, isDark])

  function toggleTheme() {
    setTheme((temaAnterior) =>
      temaAnterior === 'light'
        ? 'dark'
        : 'light',
    )
  }

  return (
    <ThemeContext.Provider
      value={{
        theme,
        isDark,
        toggleTheme,
        setTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  )
}

export default ThemeProvider
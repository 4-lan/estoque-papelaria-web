export type Theme = 'light' | 'dark'

export interface ThemeContextData {
  theme: Theme
  isDark: boolean
  toggleTheme: () => void
  setTheme: (theme: Theme) => void
}
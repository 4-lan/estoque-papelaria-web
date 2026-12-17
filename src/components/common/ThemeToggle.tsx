import {
  Moon,
  Sun,
} from 'lucide-react'

import {
  useTheme,
} from '../../hooks/useTheme'

function ThemeToggle() {
  const {
    isDark,
    toggleTheme,
  } = useTheme()

  const descricao = isDark
    ? 'Ativar tema claro'
    : 'Ativar tema escuro'

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={descricao}
      title={descricao}
      className="
        inline-flex items-center
        justify-center gap-2
        rounded-md border
        border-gray-200
        bg-white
        px-3 py-2
        text-sm font-medium
        text-slate-600
        hover:bg-gray-100
        dark:border-slate-700
        dark:bg-slate-800
        dark:text-slate-200
        dark:hover:bg-slate-700
        transition-colors
        cursor-pointer
        focus-visible:outline-2
        focus-visible:outline-offset-2
        focus-visible:outline-blue-500
      "
    >
      {isDark ? (
        <Sun size={18} />
      ) : (
        <Moon size={18} />
      )}
    </button>
  )
}

export default ThemeToggle
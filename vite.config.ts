import { defineConfig, loadEnv } from 'vite'

import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {

  const env = loadEnv(
    mode,
    process.cwd(),
    'VITE_',
  )

  const apiUrl = env.VITE_API_URL

  if (!apiUrl || !apiUrl.trim()) {

    throw new Error(
      'A variável VITE_API_URL não foi configurada.',
    )
  }

  let url: URL

  try {

    url = new URL(apiUrl)

  } catch {

    throw new Error(
      'A variável VITE_API_URL contém uma URL inválida.',
    )
  }

  if (
    !/^https?:\/\//.test(apiUrl) ||
    apiUrl !== apiUrl.trim() ||
    (
      url.protocol !== 'http:' &&
      url.protocol !== 'https:'
    ) ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    url.pathname !== '/'
  ) {

    throw new Error(
      'A variável VITE_API_URL deve conter ' +
      'uma URL HTTP ou HTTPS válida, ' +
      'sem credenciais, parâmetros ou caminhos adicionais.',
    )
  }

  return {

    plugins: [
      react(),
      tailwindcss(),
    ],

    build: {
      outDir: 'dist',
      sourcemap: false,
    },

  }
})
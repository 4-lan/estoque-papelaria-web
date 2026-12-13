
import axios from 'axios'

let tokenAutenticacao: string | null = null

export function definirToken(token: string | null) {
  tokenAutenticacao = token
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  if (tokenAutenticacao) {
    config.headers.Authorization = `Bearer ${tokenAutenticacao}`
  }

  return config
})

export default api

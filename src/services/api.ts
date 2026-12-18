import axios from 'axios';

let tokenAutenticacao: string | null = null;

export function definirToken(
    token: string | null
): void {

    tokenAutenticacao = token;
}

export function sessaoCorrespondeAoToken(
    tokenOriginal: string
): boolean {

    return (
        tokenOriginal.trim().length > 0 &&
        tokenAutenticacao !== null &&
        tokenAutenticacao === tokenOriginal
    );
}

const api = axios.create({

    baseURL: import.meta.env.VITE_API_URL,

    timeout: 15000,

    headers: {
        'Content-Type': 'application/json',
    },
});

api.interceptors.request.use(

    config => {

        const autorizacaoOriginal =
            config.headers.get('Authorization');

        // Requisições vinculadas a uma sessão específica.

        if (
            autorizacaoOriginal !== undefined &&
            autorizacaoOriginal !== null
        ) {

            if (
                tokenAutenticacao === null ||
                autorizacaoOriginal !==
                    `Bearer ${tokenAutenticacao}`
            ) {

                throw new Error(
                    'A sessão foi alterada antes do envio ' +
                    'da requisição. Entre novamente no sistema.'
                );
            }

            // Preservar o token original.
            // Nunca substituí-lo pelo token de outra sessão.

            return config;
        }

        // Comportamento padrão das demais requisições.

        if (tokenAutenticacao) {

            config.headers.set(
                'Authorization',
                `Bearer ${tokenAutenticacao}`
            );
        }

        return config;
    },

    error => {

        throw error;
    },

    {
        synchronous: true,
    }
);

export default api;
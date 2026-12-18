import type { VendaRequest } from './venda';

export const VERSAO_VENDA_PENDENTE = 1;

export interface VendaPendente {
    versao: typeof VERSAO_VENDA_PENDENTE;
    chaveIdempotencia: string;
    usuarioId: number;
    apiUrl: string;
    criadaEm: string;
    request: VendaRequest;
}

export type ResultadoLeituraVendaPendente =
    | {
        estado: 'AUSENTE';
    }
    | {
        estado: 'DISPONIVEL';
        operacao: VendaPendente;
    }
    | {
        estado: 'CORROMPIDA';
        mensagem: string;
    }
    | {
        estado: 'INDISPONIVEL';
        mensagem: string;
    };

export type ResultadoVerificacaoVendaPendente =
    | {
        estado: 'AUSENTE';
    }
    | {
        estado: 'DISPONIVEL';
        operacao: VendaPendente;
    }
    | {
        estado: 'OUTRO_USUARIO';
        mensagem: string;
    }
    | {
        estado: 'OUTRO_AMBIENTE';
        mensagem: string;
    }
    | {
        estado: 'CORROMPIDA';
        mensagem: string;
    }
    | {
        estado: 'INDISPONIVEL';
        mensagem: string;
    };
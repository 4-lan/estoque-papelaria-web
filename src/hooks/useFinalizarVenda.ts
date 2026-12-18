import { useEffect, useRef, useState } from "react";

import { sessaoCorrespondeAoToken } from "../services/api";

import axios from "axios";

import { useAuth } from "./useAuth";

import type { VendaResponse } from "../types/venda";

import type {
  VendaPendente,
  ResultadoVerificacaoVendaPendente,
} from "../types/vendaPendente";

import { listarProdutos } from "../services/produtoService";

import { registrarVenda } from "../services/vendaService";

import {
  montarVendaRequest,
  validarProdutosAtualizados,
} from "../utils/finalizacaoVendaUtils";

import type { DadosFinalizacaoVenda } from "../utils/finalizacaoVendaUtils";

import {
  CHAVE_STORAGE_VENDA_PENDENTE,
  criarVendaPendente,
  salvarVendaPendente,
  verificarVendaPendente,
  removerVendaPendente,
} from "../utils/vendaPendenteStorage";

import {
  EVENTO_STORAGE_ATUALIZADO,
  NOME_BLOQUEIO_VENDA,
  existeProcessamentoVenda,
  iniciarProcessamentoVenda,
  notificarAlteracaoStorage,
} from "../utils/protecaoVendaUtils";

type EstadoFinalizacao =
  | "OCIOSO"
  | "VALIDANDO"
  | "REGISTRANDO"
  | "RECUPERANDO"
  | "CONCLUIDA"
  | "ERRO"
  | "RESULTADO_INCERTO";

const MENSAGEM_PENDENCIA_DESAPARECIDA =
  "A operação pendente não está mais disponível. " +
  "Ela pode ter sido recuperada em outra aba ou removida " +
  "do armazenamento. Confira o atendimento anterior " +
  "com o administrador antes de continuar.";

function obterMensagemErro(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    const dados = error.response?.data;

    if (status === 401) {
      return "Sua sessão expirou. Entre novamente no sistema.";
    }

    if (status === 403) {
      return "Você não possui permissão para realizar esta operação.";
    }

    if (status === 400 || status === 404 || status === 409 || status === 422) {
      if (typeof dados === "string" && dados.trim()) {
        return dados;
      }

      if (dados && typeof dados.mensagem === "string") {
        return dados.mensagem;
      }

      if (dados && typeof dados.message === "string") {
        return dados.message;
      }

      return "Os dados da venda foram rejeitados pelo servidor.";
    }

    if (!error.response) {
      return "Não foi possível estabelecer comunicação com o servidor.";
    }

    return "Não foi possível concluir a operação.";
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Ocorreu um erro inesperado.";
}

function rejeicaoConhecida(error: unknown): boolean {
  if (!axios.isAxiosError(error)) {
    return false;
  }

  const status = error.response?.status;

  return status !== undefined && [400, 401, 403, 404, 422].includes(status);
}

function consultarPendencia(
  usuarioId: number | undefined,
): ResultadoVerificacaoVendaPendente {
  if (usuarioId === undefined) {
    return {
      estado: "INDISPONIVEL",
      mensagem: "Não foi possível identificar o operador.",
    };
  }

  return verificarVendaPendente(usuarioId);
}

function operacoesCorrespondem(
  primeira: VendaPendente,
  segunda: VendaPendente,
): boolean {
  return (
    primeira.versao === segunda.versao &&
    primeira.chaveIdempotencia === segunda.chaveIdempotencia &&
    primeira.usuarioId === segunda.usuarioId &&
    primeira.apiUrl === segunda.apiUrl &&
    primeira.criadaEm === segunda.criadaEm &&
    JSON.stringify(primeira.request) === JSON.stringify(segunda.request)
  );
}

async function executarComBloqueio<T>(operacao: () => Promise<T>): Promise<T> {
  if (typeof navigator.locks?.request !== "function") {
    throw new Error(
      "O navegador não oferece suporte à proteção " +
        "de vendas simultâneas. Utilize um navegador " +
        "compatível em localhost ou HTTPS.",
    );
  }

  return navigator.locks.request(
    NOME_BLOQUEIO_VENDA,
    {
      mode: "exclusive",
      ifAvailable: true,
    },
    async (bloqueio) => {
      if (!bloqueio) {
        throw new Error(
          "Existe uma operação de venda em andamento " +
            "em outra aba. Aguarde sua conclusão.",
        );
      }

      return operacao();
    },
  );
}

function validarRespostaVenda(
  venda: VendaResponse,
  operacao: VendaPendente,
): void {
  if (
    !venda ||
    typeof venda !== "object" ||
    !Number.isSafeInteger(venda.id) ||
    venda.id <= 0 ||
    venda.usuarioId !== operacao.usuarioId ||
    (venda.status !== "CONCLUIDA" && venda.status !== "CANCELADA") ||
    typeof venda.dataHora !== "string" ||
    !Number.isFinite(new Date(venda.dataHora).getTime()) ||
    !Array.isArray(venda.itens) ||
    venda.itens.length === 0 ||
    !Array.isArray(venda.pagamentos) ||
    venda.pagamentos.length === 0
  ) {
    throw new Error("O servidor retornou uma resposta de venda inválida.");
  }

  const valores = [
    venda.valorSubtotal,
    venda.desconto,
    venda.valorTotal,
    venda.valorRecebido,
    venda.troco,
  ];

  if (
    valores.some(
      (valor) =>
        typeof valor !== "number" || !Number.isFinite(valor) || valor < 0,
    ) ||
    venda.valorTotal <= 0
  ) {
    throw new Error("O servidor retornou valores monetários inválidos.");
  }

  const itensEsperados = new Map(
    operacao.request.itens.map((item) => [item.produtoId, item.quantidade]),
  );

  if (venda.itens.length !== itensEsperados.size) {
    throw new Error(
      "Os itens retornados não correspondem à operação pendente.",
    );
  }

  for (const item of venda.itens) {
    if (!item || itensEsperados.get(item.produtoId) !== item.quantidade) {
      throw new Error(
        "Os produtos retornados não correspondem à operação pendente.",
      );
    }

    itensEsperados.delete(item.produtoId);
  }

  const pagamentosEsperados = operacao.request.pagamentos
    .map(
      (pagamento) =>
        `${pagamento.formaPagamento}:` + `${Math.round(pagamento.valor * 100)}`,
    )
    .sort();

  const pagamentosRetornados = venda.pagamentos
    .map(
      (pagamento) =>
        `${pagamento.formaPagamento}:` + `${Math.round(pagamento.valor * 100)}`,
    )
    .sort();

  if (
    JSON.stringify(pagamentosEsperados) !== JSON.stringify(pagamentosRetornados)
  ) {
    throw new Error(
      "Os pagamentos retornados não correspondem à operação pendente.",
    );
  }

  if (
    Math.round(venda.desconto * 100) !==
    Math.round((operacao.request.desconto ?? 0) * 100)
  ) {
    throw new Error(
      "O desconto retornado não corresponde à operação pendente.",
    );
  }
}

export function useFinalizarVenda() {
  const { usuario, token } = useAuth();

  const usuarioId = usuario?.id;

  const [estado, setEstado] = useState<EstadoFinalizacao>("OCIOSO");

  const [erro, setErro] = useState("");

  const [vendaConcluida, setVendaConcluida] = useState<VendaResponse | null>(
    null,
  );

  const [vendaRecuperada, setVendaRecuperada] = useState(false);

  const [atendimentoProtegido, setAtendimentoProtegido] = useState(
    () => consultarPendencia(usuarioId).estado !== "AUSENTE",
  );

  const [, setVersaoStorage] = useState(0);

  const operacaoEmAndamento = useRef(false);

  const vendaConcluidaRef = useRef(false);

  const atendimentoProtegidoRef = useRef(atendimentoProtegido);

  const alteracaoExternaRef = useRef(false);

  const sessaoRef = useRef({
    usuarioId,
    token,
  });

  // Acompanhar a sessão autenticada.

  useEffect(() => {
    sessaoRef.current = {
      usuarioId,
      token,
    };

    return () => {
      sessaoRef.current = {
        usuarioId: undefined,
        token: null,
      };
    };
  }, [usuarioId, token]);

  // Sincronizar alterações no armazenamento.

  useEffect(() => {
    function atualizarStorage() {
      const pendencia = consultarPendencia(usuarioId);

      if (!operacaoEmAndamento.current && pendencia.estado !== "AUSENTE") {
        atendimentoProtegidoRef.current = true;

        setAtendimentoProtegido(true);
      }

      setVersaoStorage((valor) => valor + 1);
    }

    function tratarEventoStorage(event: StorageEvent) {
      if (event.key !== CHAVE_STORAGE_VENDA_PENDENTE && event.key !== null) {
        return;
      }

      // Uma alteração externa pode ocorrer
      // mesmo durante uma operação local.

      alteracaoExternaRef.current = true;

      atendimentoProtegidoRef.current = true;

      setAtendimentoProtegido(true);

      atualizarStorage();
    }

    function tratarVisibilidade() {
      if (document.visibilityState === "visible") {
        atualizarStorage();
      }
    }

    window.addEventListener("storage", tratarEventoStorage);

    window.addEventListener(EVENTO_STORAGE_ATUALIZADO, atualizarStorage);

    window.addEventListener("focus", atualizarStorage);

    window.addEventListener("pageshow", atualizarStorage);

    document.addEventListener("visibilitychange", tratarVisibilidade);

    atualizarStorage();

    return () => {
      window.removeEventListener("storage", tratarEventoStorage);

      window.removeEventListener(EVENTO_STORAGE_ATUALIZADO, atualizarStorage);

      window.removeEventListener("focus", atualizarStorage);

      window.removeEventListener("pageshow", atualizarStorage);

      document.removeEventListener("visibilitychange", tratarVisibilidade);
    };
  }, [usuarioId]);

  const verificacao = consultarPendencia(usuarioId);

  const vendaPendente =
    verificacao.estado === "DISPONIVEL" ? verificacao.operacao : null;

  const salvando =
    estado === "VALIDANDO" ||
    estado === "REGISTRANDO" ||
    estado === "RECUPERANDO";

  const recuperando = estado === "RECUPERANDO";

  const pendenciaDesaparecida =
    !salvando &&
    vendaConcluida === null &&
    verificacao.estado === "AUSENTE" &&
    (atendimentoProtegido || estado === "RESULTADO_INCERTO");

  const resultadoIncerto =
    estado === "RESULTADO_INCERTO" ||
    pendenciaDesaparecida ||
    (!salvando && verificacao.estado !== "AUSENTE");

  const podeRecuperar =
    vendaPendente !== null && !salvando && vendaConcluida === null;

  const mensagemPendencia = pendenciaDesaparecida
    ? MENSAGEM_PENDENCIA_DESAPARECIDA
    : verificacao.estado === "DISPONIVEL"
      ? "Existe uma venda pendente de confirmação. " +
        "Recupere a operação antes de iniciar outra venda."
      : verificacao.estado === "AUSENTE"
        ? ""
        : verificacao.mensagem;

  function protegerAtendimento(): void {
    atendimentoProtegidoRef.current = true;

    setAtendimentoProtegido(true);
  }

  function liberarAtendimento(): void {
    atendimentoProtegidoRef.current = false;

    alteracaoExternaRef.current = false;

    setAtendimentoProtegido(false);
  }

  function registrarResultadoIncerto(mensagem: string): void {
    protegerAtendimento();

    setEstado("RESULTADO_INCERTO");

    setErro(mensagem);
  }

  function confirmarSessao(operadorId: number, tokenOriginal: string): void {
    if (
      sessaoRef.current.usuarioId !== operadorId ||
      sessaoRef.current.token !== tokenOriginal ||
      !sessaoCorrespondeAoToken(tokenOriginal)
    ) {
      throw new Error(
        "A sessão foi alterada durante a operação. " +
          "Entre novamente no sistema.",
      );
    }
  }

  async function enviarOperacao(
    operacao: VendaPendente,
    tokenOriginal: string,
    recuperacao: boolean,
  ): Promise<VendaResponse | null> {
    let requisicaoIniciada = false;

    try {
      confirmarSessao(operacao.usuarioId, tokenOriginal);

      const pendenciaAtual = verificarVendaPendente(operacao.usuarioId);

      if (
        pendenciaAtual.estado !== "DISPONIVEL" ||
        !operacoesCorrespondem(operacao, pendenciaAtual.operacao)
      ) {
        registrarResultadoIncerto(
          "A operação armazenada foi alterada. " +
            "Não foi possível realizar o envio com segurança.",
        );

        return null;
      }

      setEstado(recuperacao ? "RECUPERANDO" : "REGISTRANDO");

      requisicaoIniciada = true;

      const resultado = await registrarVenda(
        operacao.request,
        operacao.chaveIdempotencia,
        tokenOriginal,
      );

      validarRespostaVenda(resultado.venda, operacao);

      confirmarSessao(operacao.usuarioId, tokenOriginal);

      // Remover somente após validar a resposta.

      removerVendaPendente(operacao, operacao.usuarioId);

      vendaConcluidaRef.current = true;

      setVendaConcluida(resultado.venda);

      setVendaRecuperada(!resultado.novaVenda);

      liberarAtendimento();

      setErro("");

      setEstado("CONCLUIDA");

      notificarAlteracaoStorage();

      return resultado.venda;
    } catch (error) {
      const podeRemover =
        !recuperacao && requisicaoIniciada && rejeicaoConhecida(error);

      if (podeRemover) {
        try {
          removerVendaPendente(operacao, operacao.usuarioId);

          if (alteracaoExternaRef.current) {
            registrarResultadoIncerto(MENSAGEM_PENDENCIA_DESAPARECIDA);
          } else {
            liberarAtendimento();

            setEstado("ERRO");

            setErro(obterMensagemErro(error));
          }

          notificarAlteracaoStorage();

          return null;
        } catch {
          registrarResultadoIncerto(
            "A requisição foi rejeitada, mas não foi " +
              "possível resolver a pendência armazenada. " +
              "Nenhuma nova venda deve ser iniciada.",
          );

          return null;
        }
      }

      registrarResultadoIncerto(
        obterMensagemErro(error) +
          " O resultado da operação não foi confirmado. " +
          "Não registre uma nova venda para substituí-la.",
      );

      return null;
    } finally {
      notificarAlteracaoStorage();
    }
  }

  async function finalizarVenda(
    dados: DadosFinalizacaoVenda,
  ): Promise<VendaResponse | null> {
    if (
      operacaoEmAndamento.current ||
      existeProcessamentoVenda() ||
      vendaConcluidaRef.current ||
      atendimentoProtegidoRef.current ||
      estado === "RESULTADO_INCERTO"
    ) {
      return null;
    }

    if (usuarioId === undefined || !token) {
      setEstado("ERRO");

      setErro("Entre no sistema para registrar uma venda.");

      return null;
    }

    const operadorId = usuarioId;
    const tokenOriginal = token;

    let encerrarProcessamento: (() => void) | undefined;

    operacaoEmAndamento.current = true;

    try {
      encerrarProcessamento = iniciarProcessamentoVenda();

      setErro("");

      setEstado("VALIDANDO");

      return await executarComBloqueio(async () => {
        confirmarSessao(operadorId, tokenOriginal);

        const pendencia = verificarVendaPendente(operadorId);

        if (pendencia.estado !== "AUSENTE") {
          registrarResultadoIncerto(
            pendencia.estado === "DISPONIVEL"
              ? "Existe uma venda pendente. " +
                  "Recupere a operação antes de continuar."
              : pendencia.mensagem,
          );

          return null;
        }

        if (atendimentoProtegidoRef.current) {
          registrarResultadoIncerto(MENSAGEM_PENDENCIA_DESAPARECIDA);

          return null;
        }

        // 1. Validar e montar a requisição.

        const request = montarVendaRequest(dados);

        // 2. Consultar produtos atualizados.

        const produtosAtualizados = await listarProdutos();

        confirmarSessao(operadorId, tokenOriginal);

        // 3. Validar preços e estoque.

        validarProdutosAtualizados(dados.itens, produtosAtualizados);

        // 4. Verificar novamente a proteção.

        const pendenciaAtual = verificarVendaPendente(operadorId);

        if (
          atendimentoProtegidoRef.current ||
          pendenciaAtual.estado !== "AUSENTE"
        ) {
          registrarResultadoIncerto(
            "O armazenamento de vendas foi alterado " +
              "durante a validação. Confira a operação.",
          );

          return null;
        }

        // 5. Criar a operação com UUID.

        const operacao = criarVendaPendente(operadorId, request);

        // 6. Persistir antes de enviar.

        protegerAtendimento();

        salvarVendaPendente(operacao);

        notificarAlteracaoStorage();

        // 7. Enviar a operação persistida.

        return enviarOperacao(operacao, tokenOriginal, false);
      });
    } catch (error) {
      const pendencia = verificarVendaPendente(operadorId);

      if (atendimentoProtegidoRef.current || pendencia.estado !== "AUSENTE") {
        registrarResultadoIncerto(obterMensagemErro(error));
      } else {
        setEstado("ERRO");

        setErro(obterMensagemErro(error));
      }

      return null;
    } finally {
      operacaoEmAndamento.current = false;

      encerrarProcessamento?.();

      notificarAlteracaoStorage();
    }
  }

  async function recuperarVenda(): Promise<VendaResponse | null> {
    if (
      operacaoEmAndamento.current ||
      existeProcessamentoVenda() ||
      vendaConcluidaRef.current
    ) {
      return null;
    }

    if (usuarioId === undefined || !token) {
      registrarResultadoIncerto(
        "Entre novamente no sistema para recuperar a venda.",
      );

      return null;
    }

    const operacaoEsperada = vendaPendente;

    if (!operacaoEsperada) {
      registrarResultadoIncerto(
        "Nenhuma operação disponível foi selecionada " + "para recuperação.",
      );

      return null;
    }

    const operadorId = usuarioId;
    const tokenOriginal = token;

    let encerrarProcessamento: (() => void) | undefined;

    operacaoEmAndamento.current = true;

    try {
      encerrarProcessamento = iniciarProcessamentoVenda();

      protegerAtendimento();

      setErro("");

      setEstado("RECUPERANDO");

      return await executarComBloqueio(async () => {
        confirmarSessao(operadorId, tokenOriginal);

        const pendencia = verificarVendaPendente(operadorId);

        if (pendencia.estado !== "DISPONIVEL") {
          registrarResultadoIncerto(
            pendencia.estado === "AUSENTE"
              ? MENSAGEM_PENDENCIA_DESAPARECIDA
              : pendencia.mensagem,
          );

          return null;
        }

        if (!operacoesCorrespondem(operacaoEsperada, pendencia.operacao)) {
          registrarResultadoIncerto(
            "A operação pendente foi substituída " +
              "ou alterada. Confira os dados antes " +
              "de tentar recuperá-la novamente.",
          );

          return null;
        }

        // Não gerar outro UUID.
        // Não reconstruir a requisição.
        // Não validar novamente o estoque.

        return enviarOperacao(pendencia.operacao, tokenOriginal, true);
      });
    } catch (error) {
      registrarResultadoIncerto(obterMensagemErro(error));

      return null;
    } finally {
      operacaoEmAndamento.current = false;

      encerrarProcessamento?.();

      notificarAlteracaoStorage();
    }
  }

  function limparErro(): void {
    if (
      operacaoEmAndamento.current ||
      existeProcessamentoVenda() ||
      vendaConcluidaRef.current ||
      atendimentoProtegidoRef.current ||
      estado === "RESULTADO_INCERTO"
    ) {
      return;
    }

    const pendencia = consultarPendencia(usuarioId);

    if (pendencia.estado !== "AUSENTE") {
      return;
    }

    setErro("");

    setEstado("OCIOSO");
  }

  function prepararNovaVenda(): boolean {
    if (operacaoEmAndamento.current || existeProcessamentoVenda()) {
      return false;
    }

    const pendencia = consultarPendencia(usuarioId);

    if (pendencia.estado !== "AUSENTE") {
      registrarResultadoIncerto(
        pendencia.estado === "DISPONIVEL"
          ? "Existe uma venda pendente de confirmação."
          : pendencia.mensagem,
      );

      return false;
    }

    if (atendimentoProtegidoRef.current || estado === "RESULTADO_INCERTO") {
      return false;
    }

    vendaConcluidaRef.current = false;

    liberarAtendimento();

    setVendaConcluida(null);

    setVendaRecuperada(false);

    setErro("");

    setEstado("OCIOSO");

    return true;
  }

  function encerrarAtendimentoAnterior(
    conferenciaConfirmada: boolean,
  ): boolean {
    if (
      !conferenciaConfirmada ||
      operacaoEmAndamento.current ||
      existeProcessamentoVenda() ||
      vendaConcluidaRef.current
    ) {
      return false;
    }

    if (!atendimentoProtegidoRef.current && estado !== "RESULTADO_INCERTO") {
      return false;
    }

    const pendencia = consultarPendencia(usuarioId);

    if (pendencia.estado !== "AUSENTE") {
      registrarResultadoIncerto(
        "Ainda existe uma operação pendente. " +
          "Não é possível encerrar este atendimento.",
      );

      return false;
    }

    liberarAtendimento();

    setVendaConcluida(null);

    setVendaRecuperada(false);

    setErro("");

    setEstado("OCIOSO");

    return true;
  }

  return {
    estado,

    erro: pendenciaDesaparecida
      ? MENSAGEM_PENDENCIA_DESAPARECIDA
      : erro || mensagemPendencia,

    salvando,
    recuperando,
    resultadoIncerto,
    pendenciaDesaparecida,
    vendaConcluida,
    vendaRecuperada,
    vendaPendente,
    podeRecuperar,

    estadoPendencia: verificacao.estado,

    finalizarVenda,
    recuperarVenda,
    limparErro,
    prepararNovaVenda,
    encerrarAtendimentoAnterior,
  };
}

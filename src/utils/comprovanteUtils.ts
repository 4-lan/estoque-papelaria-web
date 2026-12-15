import type { VendaResponse } from '../types/venda';

import {
    obterRotuloFormaPagamento
} from './pagamentoUtils';

export const NOME_PAPELARIA =
    'Papelaria Papel e Carinho';

export function formatarMoedaComprovante(
    valor: number
): string {

    return valor.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    });
}

export function formatarNumeroVenda(
    id: number
): string {

    return `#${String(id).padStart(6, '0')}`;
}

export function formatarDataHoraVenda(
    dataHora: string
): string {

    const data = new Date(dataHora);

    if (Number.isNaN(data.getTime())) {
        return dataHora;
    }

    return data.toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
}

function escaparHtml(
    valor: string | number
): string {

    return String(valor)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function gerarHtmlComprovante(
    venda: VendaResponse
): string {

    const itensHtml = venda.itens.map(item => `
        <tr>
            <td>
                ${escaparHtml(item.produtoNome)}
                <div class="detalhe">
                    ${formatarMoedaComprovante(
                        item.precoUnitario
                    )} / un.
                </div>
            </td>

            <td class="centralizado">
                ${item.quantidade}
            </td>

            <td class="direita">
                ${formatarMoedaComprovante(
                    item.subtotal
                )}
            </td>
        </tr>
    `).join('');

    const pagamentosHtml = venda.pagamentos.map(
        pagamento => `
            <div class="linha">
                <span>
                    ${escaparHtml(
                        obterRotuloFormaPagamento(
                            pagamento.formaPagamento
                        )
                    )}
                </span>

                <span>
                    ${formatarMoedaComprovante(
                        pagamento.valor
                    )}
                </span>
            </div>
        `
    ).join('');

    const totalUnidades = venda.itens.reduce(
        (total, item) => total + item.quantidade,
        0
    );

    return `
        <!DOCTYPE html>

        <html lang="pt-BR">

        <head>

            <meta charset="UTF-8">

            <meta
                name="viewport"
                content="width=device-width, initial-scale=1.0"
            >

            <title>
                Comprovante ${formatarNumeroVenda(venda.id)}
            </title>

            <style>

                * {
                    box-sizing: border-box;
                }

                body {
                    margin: 0;
                    padding: 12px;
                    background: #ffffff;
                    color: #000000;
                    font-family: Arial, sans-serif;
                    font-size: 12px;
                }

                .comprovante {
                    width: 100%;
                    max-width: 76mm;
                    margin: 0 auto;
                }

                .cabecalho {
                    text-align: center;
                }

                h1 {
                    font-size: 17px;
                    margin: 0 0 6px;
                }

                h2 {
                    font-size: 12px;
                    margin: 10px 0;
                }

                p {
                    margin: 5px 0;
                }

                .separador {
                    border: 0;
                    border-top: 1px dashed #000000;
                    margin: 12px 0;
                }

                .linha {
                    display: flex;
                    justify-content: space-between;
                    gap: 8px;
                    margin: 6px 0;
                }

                .linha span:last-child {
                    text-align: right;
                    white-space: nowrap;
                }

                table {
                    width: 100%;
                    border-collapse: collapse;
                    font-size: 11px;
                }

                th {
                    text-align: left;
                    border-bottom: 1px solid #000000;
                    padding: 6px 2px;
                }

                td {
                    padding: 7px 2px;
                    vertical-align: top;
                    overflow-wrap: anywhere;
                }

                .detalhe {
                    font-size: 10px;
                    margin-top: 3px;
                }

                .centralizado {
                    text-align: center;
                }

                .direita {
                    text-align: right;
                    white-space: nowrap;
                }

                .total {
                    font-size: 16px;
                    font-weight: bold;
                }

                .rodape {
                    text-align: center;
                    margin-top: 16px;
                }

                .cancelada {
                    text-align: center;
                    border: 2px solid #000000;
                    font-weight: bold;
                    padding: 8px;
                    margin-top: 10px;
                }

                @page {
                    margin: 4mm;
                }

                @media print {

                    body {
                        padding: 0;
                    }

                    tr {
                        break-inside: avoid;
                    }

                    thead {
                        display: table-header-group;
                    }

                    .rodape {
                        break-inside: avoid;
                    }
                }

            </style>

        </head>

        <body>

            <main class="comprovante">

                <header class="cabecalho">

                    <h1>
                        ${escaparHtml(NOME_PAPELARIA)}
                    </h1>

                    <p>COMPROVANTE NÃO FISCAL</p>

                </header>

                ${
                    venda.status === 'CANCELADA'
                        ? '<div class="cancelada">VENDA CANCELADA</div>'
                        : ''
                }

                <hr class="separador">

                <p>
                    <strong>Venda:</strong>
                    ${formatarNumeroVenda(venda.id)}
                </p>

                <p>
                    <strong>Data:</strong>
                    ${escaparHtml(
                        formatarDataHoraVenda(venda.dataHora)
                    )}
                </p>

                <p>
                    <strong>Atendente:</strong>
                    ${escaparHtml(venda.usuarioNome)}
                </p>

                <hr class="separador">

                <table>

                    <thead>
                        <tr>
                            <th>Produto</th>
                            <th class="centralizado">Qtd.</th>
                            <th class="direita">Total</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${itensHtml}
                    </tbody>

                </table>

                <hr class="separador">

                <div class="linha">
                    <span>Total de unidades</span>
                    <span>${totalUnidades}</span>
                </div>

                <div class="linha">
                    <span>Subtotal</span>
                    <span>
                        ${formatarMoedaComprovante(
                            venda.valorSubtotal
                        )}
                    </span>
                </div>

                <div class="linha">
                    <span>Desconto</span>
                    <span>
                        ${formatarMoedaComprovante(
                            venda.desconto
                        )}
                    </span>
                </div>

                <div class="linha total">
                    <span>TOTAL</span>
                    <span>
                        ${formatarMoedaComprovante(
                            venda.valorTotal
                        )}
                    </span>
                </div>

                <hr class="separador">

                <h2>FORMAS DE PAGAMENTO</h2>

                ${pagamentosHtml}

                <hr class="separador">

                <div class="linha">
                    <span>Valor recebido</span>
                    <span>
                        ${formatarMoedaComprovante(
                            venda.valorRecebido
                        )}
                    </span>
                </div>

                <div class="linha total">
                    <span>Troco</span>
                    <span>
                        ${formatarMoedaComprovante(
                            venda.troco
                        )}
                    </span>
                </div>

                <hr class="separador">

                <footer class="rodape">

                    <p>
                        <strong>
                            Obrigado pela preferência!
                        </strong>
                    </p>

                    <p>Volte sempre!</p>

                    <p>
                        Este comprovante não possui valor fiscal.
                    </p>

                </footer>

            </main>

        </body>

        </html>
    `;
}

export function imprimirComprovante(
    venda: VendaResponse
): void {

    const janela = window.open(
        '',
        '_blank',
        'width=480,height=720'
    );

    if (!janela) {
        throw new Error(
            'Não foi possível abrir a janela de impressão. ' +
            'Verifique se o navegador está bloqueando pop-ups.'
        );
    }

    try {

        janela.opener = null;

        janela.document.open();

        janela.document.write(
            gerarHtmlComprovante(venda)
        );

        janela.document.close();

        janela.focus();

        janela.print();

    } catch {

        janela.close();

        throw new Error(
            'Não foi possível preparar o comprovante para impressão.'
        );
    }
}
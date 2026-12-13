
import { useEffect, useState } from 'react'

import {
  Search,
  RefreshCw,
  LoaderCircle,
  Package,
  AlertTriangle,
} from 'lucide-react'

import { listarProdutos } from '../services/produtoService'
import type { ProdutoResponse } from '../types/produto'

function formatarMoeda(valor: number): string {
  return valor.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  })
}

function ProdutosPage() {
  const [produtos, setProdutos] =
    useState<ProdutoResponse[]>([])

  const [busca, setBusca] = useState('')
  const [categoria, setCategoria] = useState('')
  const [situacao, setSituacao] = useState('TODOS')

  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [atualizacao, setAtualizacao] = useState(0)

  useEffect(() => {
    let ativo = true

    async function carregarProdutos() {
      try {
        const response = await listarProdutos()

        if (ativo) {
          setProdutos(response)
          setErro('')
        }
      } catch {
        if (ativo) {
          setErro('Não foi possível carregar os produtos.')
        }
      } finally {
        if (ativo) {
          setCarregando(false)
        }
      }
    }

    void carregarProdutos()

    return () => {
      ativo = false
    }
  }, [atualizacao])

  function atualizarProdutos() {
    setCarregando(true)
    setErro('')
    setAtualizacao((valor) => valor + 1)
  }

  function limparFiltros() {
    setBusca('')
    setCategoria('')
    setSituacao('TODOS')
  }

  const categorias = Array.from(
    new Map(
      produtos.map((produto) => [
        produto.categoriaId,
        produto.categoriaNome,
      ])
    ).entries()
  ).sort((a, b) => a[1].localeCompare(b[1], 'pt-BR'))

  const produtosFiltrados = produtos
    .filter((produto) => {
      const termo = busca.trim().toLowerCase()

      const correspondeBusca =
        produto.nome.toLowerCase().includes(termo) ||
        (produto.codigo ?? '').toLowerCase().includes(termo)

      const correspondeCategoria =
        categoria === '' ||
        String(produto.categoriaId) === categoria

      const correspondeSituacao =
        situacao === 'TODOS' ||
        (situacao === 'ATIVOS' && produto.ativo) ||
        (situacao === 'INATIVOS' && !produto.ativo)

      return (
        correspondeBusca &&
        correspondeCategoria &&
        correspondeSituacao
      )
    })
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))

  return (
    <div className="space-y-6">

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Produtos
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            Consulte os produtos cadastrados na papelaria.
          </p>
        </div>

        <button
          type="button"
          onClick={atualizarProdutos}
          disabled={carregando}
          className="flex items-center gap-2 bg-white border border-gray-300 rounded-md px-4 py-2 text-sm text-slate-700 hover:bg-gray-50 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <RefreshCw
            size={16}
            className={carregando ? 'animate-spin' : ''}
          />

          Atualizar
        </button>

      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-end">

          <div>

            <label
              htmlFor="busca"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Buscar produto
            </label>

            <div className="relative">

              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                id="busca"
                type="text"
                value={busca}
                onChange={(event) => setBusca(event.target.value)}
                placeholder="Nome ou código..."
                className="w-full border border-gray-300 rounded-md pl-10 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
              />

            </div>

          </div>

          <div>

            <label
              htmlFor="categoria"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Categoria
            </label>

            <select
              id="categoria"
              value={categoria}
              onChange={(event) => setCategoria(event.target.value)}
              className="w-full bg-white border border-gray-300 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
            >

              <option value="">Todas as categorias</option>

              {categorias.map(([id, nome]) => (
                <option key={id} value={id}>
                  {nome}
                </option>
              ))}

            </select>

          </div>

          <div>

            <label
              htmlFor="situacao"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Situação
            </label>

            <select
              id="situacao"
              value={situacao}
              onChange={(event) => setSituacao(event.target.value)}
              className="w-full bg-white border border-gray-300 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
            >
              <option value="TODOS">Todos</option>
              <option value="ATIVOS">Ativos</option>
              <option value="INATIVOS">Inativos</option>
            </select>

          </div>

          <button
            type="button"
            onClick={limparFiltros}
            className="border border-gray-300 rounded-md px-4 py-2.5 text-sm text-slate-700 hover:bg-gray-50 cursor-pointer"
          >
            Limpar filtros
          </button>

        </div>

      </div>

      {carregando && (
        <div className="bg-white border border-gray-200 rounded-lg p-12 flex items-center justify-center gap-3 text-gray-500">

          <LoaderCircle
            size={24}
            className="animate-spin"
          />

          Carregando produtos...

        </div>
      )}

      {!carregando && erro && (
        <div
          role="alert"
          className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 text-sm"
        >
          {erro}
        </div>
      )}

      {!carregando && !erro && (

        <div className="bg-white border border-gray-200 rounded-lg shadow-sm">

          <div className="p-5 border-b border-gray-200 flex items-center gap-3">

            <Package
              size={22}
              className="text-slate-600"
            />

            <div>
              <h2 className="font-semibold text-slate-800">
                Produtos cadastrados
              </h2>

              <p className="text-sm text-gray-500">
                {produtos.length} produto(s) no sistema.
              </p>
            </div>

          </div>

          <div className="overflow-x-auto">

            <table className="w-full text-sm text-left">

              <thead className="bg-gray-50 text-gray-600">

                <tr>
                  <th className="px-5 py-3 font-medium">
                    Código
                  </th>

                  <th className="px-5 py-3 font-medium">
                    Produto
                  </th>

                  <th className="px-5 py-3 font-medium">
                    Categoria
                  </th>

                  <th className="px-5 py-3 font-medium">
                    Preço de venda
                  </th>

                  <th className="px-5 py-3 font-medium">
                    Estoque
                  </th>

                  <th className="px-5 py-3 font-medium">
                    Status
                  </th>
                </tr>

              </thead>

              <tbody className="divide-y divide-gray-200">

                {produtosFiltrados.length === 0 ? (

                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-12 text-center text-gray-500"
                    >

                      <Package
                        size={32}
                        className="mx-auto mb-3 text-gray-400"
                      />

                      Nenhum produto encontrado.

                    </td>
                  </tr>

                ) : (

                  produtosFiltrados.map((produto) => {

                    const estoqueBaixo =
                      produto.ativo &&
                      produto.quantidadeEstoque <= produto.estoqueMinimo

                    return (

                      <tr
                        key={produto.id}
                        className="hover:bg-gray-50"
                      >

                        <td className="px-5 py-4 text-gray-600 whitespace-nowrap">
                          {produto.codigo || '—'}
                        </td>

                        <td className="px-5 py-4">

                          <p className="font-medium text-slate-800">
                            {produto.nome}
                          </p>

                          {produto.descricao && (
                            <p className="text-xs text-gray-500 mt-1">
                              {produto.descricao}
                            </p>
                          )}

                        </td>

                        <td className="px-5 py-4 text-gray-600">
                          {produto.categoriaNome}
                        </td>

                        <td className="px-5 py-4 font-medium text-slate-700 whitespace-nowrap">
                          {formatarMoeda(produto.precoVenda)}
                        </td>

                        <td className="px-5 py-4">

                          <div className="flex items-center gap-2">

                            <span
                              className={`font-medium ${
                                estoqueBaixo
                                  ? 'text-amber-600'
                                  : 'text-slate-700'
                              }`}
                            >
                              {produto.quantidadeEstoque}
                            </span>

                            {estoqueBaixo && (
                              <span title="Estoque baixo">
                                <AlertTriangle
                                  size={16}
                                  className="text-amber-500"
                                />
                              </span>
                            )}

                          </div>

                          <p className="text-xs text-gray-500 mt-1">
                            Mínimo: {produto.estoqueMinimo}
                          </p>

                        </td>

                        <td className="px-5 py-4">

                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                              produto.ativo
                                ? 'bg-green-100 text-green-700'
                                : 'bg-gray-100 text-gray-600'
                            }`}
                          >
                            {produto.ativo ? 'Ativo' : 'Inativo'}
                          </span>

                        </td>

                      </tr>
                    )
                  })

                )}

              </tbody>

            </table>

          </div>

          <div className="border-t border-gray-200 px-5 py-4 text-sm text-gray-500">
            Exibindo {produtosFiltrados.length} de {produtos.length} produto(s).
          </div>

        </div>

      )}

    </div>
  )
}

export default ProdutosPage

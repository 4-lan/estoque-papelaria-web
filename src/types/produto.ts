
export interface ProdutoResponse {
  id: number
  nome: string
  descricao: string | null
  codigo: string | null
  precoVenda: number
  quantidadeEstoque: number
  estoqueMinimo: number
  ativo: boolean
  categoriaId: number
  categoriaNome: string
}

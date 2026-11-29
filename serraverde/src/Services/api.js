
const API_URL = (
  import.meta.env.VITE_API_URL || 'https://serraverde-api.onrender.com'
).replace(/\/+$/, '')

async function requisicao(endpoint, opcoes = {}) {
  const resposta = await fetch(`${API_URL}${endpoint}`, {
    ...opcoes,
    headers: {
      'Content-Type': 'application/json',
      ...opcoes.headers,
    },
  })

  const texto = await resposta.text()

  let dados = null

  try {
    dados = texto ? JSON.parse(texto) : null
  } catch {
    dados = texto
  }

  if (!resposta.ok) {
    const mensagem =
      dados?.message ||
      dados?.mensagem ||
      dados?.details ||
      dados?.hint ||
      (typeof dados === 'string' ? dados : null) ||
      `Erro na requisição: ${resposta.status}`

    throw new Error(mensagem)
  }

  return dados
}

export const api = {
  // PRODUTOS
  listarProdutos: () => requisicao('/api/Produtos'),

  criarProduto: dados =>
    requisicao('/api/Produtos', {
      method: 'POST',
      body: JSON.stringify(dados),
    }),

  atualizarProduto: (id, dados) =>
    requisicao(`/api/Produtos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dados),
    }),

  excluirProduto: id =>
    requisicao(`/api/Produtos/${id}`, {
      method: 'DELETE',
    }),

  buscarProduto: id =>
    requisicao(`/api/Produtos/${id}`),

  // MOVIMENTAÇÕES DE ESTOQUE
  listarMovimentacoes: () =>
    requisicao('/api/MovimentacoesEstoque'),

  listarMovimentacoesProduto: produtoId =>
    requisicao(`/api/MovimentacoesEstoque/produto/${produtoId}`),

  criarMovimentacao: (produtoId, dados) =>
    requisicao(`/api/MovimentacoesEstoque/${produtoId}`, {
      method: 'POST',
      body: JSON.stringify(dados),
    }),

  // CAIXA
  consultarCaixaAberto: () =>
    requisicao('/api/Caixa/aberto'),

  listarCaixas: () =>
    requisicao('/api/Caixa'),

  abrirCaixa: valorInicial =>
    requisicao('/api/Caixa/abrir', {
      method: 'POST',
      body: JSON.stringify({ valorInicial }),
    }),

  fecharCaixa: (id, valorFinal) =>
    requisicao(`/api/Caixa/${id}/fechar`, {
      method: 'POST',
      body: JSON.stringify({ valorFinal }),
    }),

  // COMANDAS
  listarComandas: caixaId =>
    requisicao(`/api/Comandas/caixa/${caixaId}`),

  buscarComanda: id =>
    requisicao(`/api/Comandas/${id}`),

  criarComanda: (caixaId, nomeCliente) =>
    requisicao(
      `/api/Comandas?caixaId=${caixaId}&nomeCliente=${encodeURIComponent(nomeCliente || '')}`,
      { method: 'POST' }
    ),

  adicionarItem: (comandaId, produtoId, quantidade) =>
    requisicao(`/api/Comandas/${comandaId}/itens`, {
      method: 'POST',
      body: JSON.stringify({ produtoId, quantidade }),
    }),

  atualizarItem: (itemId, quantidade) =>
    requisicao(`/api/Comandas/itens/${itemId}`, {
      method: 'PUT',
      body: JSON.stringify({ quantidade }),
    }),

  removerItem: itemId =>
    requisicao(`/api/Comandas/itens/${itemId}`, {
      method: 'DELETE',
    }),

  cancelarComanda: (comandaId, motivo) =>
    requisicao(`/api/Comandas/${comandaId}/cancelar`, {
      method: 'POST',
      body: JSON.stringify({ motivo }),
    }),

  finalizarComanda: (comandaId, formaPagamento, valorRecebido) =>
    requisicao(`/api/Comandas/${comandaId}/finalizar`, {
      method: 'POST',
      body: JSON.stringify({ formaPagamento, valorRecebido }),
    }),

  // VENDAS
  listarVendas: () =>
    requisicao('/api/Vendas'),

  listarVendasCaixa: caixaId =>
    requisicao(`/api/Vendas/caixa/${caixaId}`),

  // RELATÓRIOS
  listarRelatorioVendas: (inicio, fim) => {
    const parametros = new URLSearchParams({
      inicio,
      fim,
    })

    return requisicao(
      `/api/Relatorios/vendas?${parametros.toString()}`
    )
  },
}


import { useEffect, useMemo, useState } from 'react'

import { api } from '../Services/api.js'

import EstoqueResumo from '../Components/Estoque/EstoqueResumo'
import EstoqueFiltros from '../Components/Estoque/EstoqueFiltros'
import EstoqueTabela from '../Components/Estoque/EstoqueTabela'
import EstoqueModal from '../Components/Estoque/EstoqueModal'
import EstoqueMovimentacao from '../Components/Estoque/EstoqueMovimentacao'
import EstoqueHistorico from '../Components/Estoque/EstoqueHistorico'
import Navbar from '../Components/Caixa/Navbar'
import '../Css/Estoque.css'

function Estoque() {
  const [produtos, setProdutos] = useState([])
  const [historico, setHistorico] = useState([])

  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  const [busca, setBusca] = useState('')
  const [categoria, setCategoria] = useState('Todas')
  const [status, setStatus] = useState('Todos')

  const [modalAberto, setModalAberto] = useState(false)
  const [produtoEditando, setProdutoEditando] = useState(null)

  const [movimentacaoAberta, setMovimentacaoAberta] = useState(false)
  const [produtoMovimentado, setProdutoMovimentado] = useState(null)

  async function carregarDados() {
    try {
      setErro('')

      const [produtosResposta, historicoResposta] = await Promise.all([
        api.listarProdutos(),
        api.listarMovimentacoes()
      ])

      const listaProdutos = Array.isArray(produtosResposta)
        ? produtosResposta
        : []

      const listaHistorico = Array.isArray(historicoResposta)
        ? historicoResposta
        : []

      const produtosFormatados = listaProdutos.map(produto => ({
        ...produto,
        id: Number(produto.id),
        quantidade: Number(produto.quantidade || 0),
        minimo: Number(produto.minimo ?? produto.estoque_minimo ?? 0),
        custo: Number(produto.custo || 0),
        preco_venda: Number(produto.preco_venda || 0)
      }))

      setProdutos(produtosFormatados)

      const nomesProdutos = new Map(
        produtosFormatados.map(produto => [
          Number(produto.id),
          produto.nome
        ])
      )

      const historicoFormatado = listaHistorico.map(item => {
        const tipoOriginal = item.tipo || ''

        let tipo = tipoOriginal

        if (tipoOriginal.toLowerCase() === 'saida') {
          tipo = 'Saída'
        }

        return {
          id: item.id,
          produto:
            nomesProdutos.get(Number(item.produto_id)) ||
            `Produto #${item.produto_id}`,
          tipo,
          quantidade: Number(item.quantidade || 0),
          motivo: item.motivo || '',
          data: item.criado_em
            ? new Date(item.criado_em).toLocaleString('pt-BR')
            : ''
        }
      })

      setHistorico(historicoFormatado)
    } catch (error) {
      console.error('Erro ao carregar estoque:', error)
      setErro(error.message || 'Não foi possível carregar o estoque.')
    } finally {
      setCarregando(false)
    }
  }

  useEffect(() => {
    carregarDados()
  }, [])

  const produtosFiltrados = useMemo(() => {
    return produtos.filter(produto => {
      const correspondeBusca = produto.nome
        .toLowerCase()
        .includes(busca.toLowerCase())

      const correspondeCategoria =
        categoria === 'Todas' || produto.categoria === categoria

      const situacao =
        produto.quantidade === 0
          ? 'Zerado'
          : produto.quantidade <= produto.minimo
            ? 'Baixo'
            : 'Normal'

      const correspondeStatus =
        status === 'Todos' || situacao === status

      return correspondeBusca && correspondeCategoria && correspondeStatus
    })
  }, [produtos, busca, categoria, status])

  async function salvarProduto(dados) {
    const dadosApi = {
      nome: dados.nome,
      categoria: dados.categoria,
      quantidade: Number(dados.quantidade),
      minimo: Number(dados.minimo),
      custo: Number(dados.custo),
      preco_venda: Number(dados.preco_venda)
    }

    try {
      if (produtoEditando) {
        await api.atualizarProduto(produtoEditando.id, dadosApi)
        alert('Produto atualizado com sucesso!')
      } else {
        await api.criarProduto(dadosApi)
        alert('Produto cadastrado com sucesso!')
      }

      setModalAberto(false)
      setProdutoEditando(null)

      await carregarDados()
    } catch (error) {
      console.error('Erro ao salvar produto:', error)
      alert(error.message || 'Não foi possível salvar o produto.')
    }
  }

  async function excluirProduto(id) {
    const produto = produtos.find(item => item.id === id)

    if (!produto) return

    const confirmar = window.confirm(
      `Deseja realmente excluir ${produto.nome}?`
    )

    if (!confirmar) return

    try {
      await api.excluirProduto(id)

      alert('Produto removido do estoque.')
      await carregarDados()
    } catch (error) {
      console.error('Erro ao excluir produto:', error)
      alert(error.message || 'Não foi possível excluir o produto.')
    }
  }

  function abrirEdicao(produto) {
    setProdutoEditando(produto)
    setModalAberto(true)
  }

  function abrirNovoProduto() {
    setProdutoEditando(null)
    setModalAberto(true)
  }

  function abrirMovimentacao(produto) {
    setProdutoMovimentado(produto)
    setMovimentacaoAberta(true)
  }

  async function salvarMovimentacao(dados) {
    if (!produtoMovimentado) return

    const quantidade = Number(dados.quantidade)

    if (!Number.isInteger(quantidade) || quantidade <= 0) {
      alert('Informe uma quantidade inteira válida.')
      return
    }

    if (
      dados.tipo === 'Saída' &&
      quantidade > produtoMovimentado.quantidade
    ) {
      alert('Não existe quantidade suficiente no estoque.')
      return
    }

    if (!dados.motivo.trim()) {
      alert('Informe o motivo da movimentação.')
      return
    }

    try {
      await api.criarMovimentacao(produtoMovimentado.id, {
        tipo: dados.tipo,
        quantidade,
        motivo: dados.motivo.trim()
      })

      alert('Movimentação registrada com sucesso!')

      setMovimentacaoAberta(false)
      setProdutoMovimentado(null)

      await carregarDados()
    } catch (error) {
      console.error('Erro ao movimentar estoque:', error)
      alert(error.message || 'Não foi possível registrar a movimentação.')
    }
  }

  return (
    <div>
      <Navbar />

      <div className="estoque-page">
        <main className="estoque-container">
          <header className="estoque-header">
            <div>
              <span className="estoque-subtitulo">
                GESTÃO DO PESQUEIRO
              </span>
              <h1>Estoque</h1>
              <p>Controle seus produtos, entradas e saídas.</p>
            </div>

            <button
              className="btn-novo-produto"
              onClick={abrirNovoProduto}
              disabled={carregando}
            >
              + Novo produto
            </button>
          </header>

          {carregando ? (
            <p>Carregando estoque...</p>
          ) : erro ? (
            <div>
              <p>{erro}</p>
              <button onClick={carregarDados}>
                Tentar novamente
              </button>
            </div>
          ) : (
            <>
              <EstoqueResumo produtos={produtos} />

              <section className="estoque-section">
                <div className="estoque-section-header">
                  <div>
                    <h2>Produtos cadastrados</h2>
                    <p>
                      Gerencie os produtos disponíveis no estabelecimento.
                    </p>
                  </div>
                </div>

                <EstoqueFiltros
                  busca={busca}
                  setBusca={setBusca}
                  categoria={categoria}
                  setCategoria={setCategoria}
                  status={status}
                  setStatus={setStatus}
                />

                <EstoqueTabela
                  produtos={produtosFiltrados}
                  onEditar={abrirEdicao}
                  onExcluir={excluirProduto}
                  onMovimentar={abrirMovimentacao}
                />
              </section>

              <EstoqueHistorico historico={historico} />
            </>
          )}
        </main>

        {modalAberto && (
          <EstoqueModal
            produto={produtoEditando}
            onSalvar={salvarProduto}
            onFechar={() => {
              setModalAberto(false)
              setProdutoEditando(null)
            }}
          />
        )}

        {movimentacaoAberta && produtoMovimentado && (
          <EstoqueMovimentacao
            produto={produtoMovimentado}
            onSalvar={salvarMovimentacao}
            onFechar={() => {
              setMovimentacaoAberta(false)
              setProdutoMovimentado(null)
            }}
          />
        )}
      </div>
    </div>
  )
}

export default Estoque

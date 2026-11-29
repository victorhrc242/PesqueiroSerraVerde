
import { useEffect, useState } from 'react'
import { api } from '../../Services/api'

const moeda = valor =>
  Number(valor || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  })

function CatalogoProdutos({ comandaSelecionada, onAdicionarProduto }) {
  const [busca, setBusca] = useState('')
  const [categoria, setCategoria] = useState('Todos')
  const [produtos, setProdutos] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  async function carregarProdutos() {
    try {
      setCarregando(true)
      setErro('')

      const resposta = await api.listarProdutos()

      const lista = Array.isArray(resposta)
        ? resposta
        : resposta?.data || []

      const produtosFormatados = lista
        .filter(produto => produto.ativo !== false)
        .map(produto => ({
          ...produto,
          id: produto.id,
          nome: produto.nome,
          categoria: produto.categoria || 'Outros',
          preco: Number(produto.preco_venda ?? produto.preco ?? 0),
        }))

      setProdutos(produtosFormatados)
    } catch (error) {
      console.error('Erro ao carregar produtos:', error)
      setErro(error.message || 'Não foi possível carregar os produtos.')
    } finally {
      setCarregando(false)
    }
  }

  useEffect(() => {
    carregarProdutos()
  }, [])

  const categorias = [
    'Todos',
    ...new Set(produtos.map(produto => produto.categoria)),
  ]

  const produtosFiltrados = produtos.filter(produto => {
    const correspondeBusca = produto.nome
      .toLowerCase()
      .includes(busca.toLowerCase())

    const correspondeCategoria =
      categoria === 'Todos' || produto.categoria === categoria

    return correspondeBusca && correspondeCategoria
  })

  return (
    <section className="painel-venda">

      <div className="painel-titulo">
        <div>
          <h2>Produtos</h2>
          <span>
            Selecione uma comanda e lance os produtos
          </span>
        </div>
      </div>

      <input
        className="busca-produto"
        placeholder="Buscar produto..."
        value={busca}
        onChange={e => setBusca(e.target.value)}
      />

      <div className="categorias">
        {categorias.map(item => (
          <button
            key={item}
            className={
              categoria === item ? 'categoria-ativa' : ''
            }
            onClick={() => setCategoria(item)}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="produtos-grid">

        {carregando && (
          <p className="aviso-selecao">
            Carregando produtos...
          </p>
        )}

        {!carregando && erro && (
          <div className="aviso-selecao">
            <p>{erro}</p>
            <button onClick={carregarProdutos}>
              Tentar novamente
            </button>
          </div>
        )}

        {!carregando && !erro && produtosFiltrados.map(produto => (
          <button
            key={produto.id}
            className="produto-card"
            disabled={!comandaSelecionada}
            onClick={() => onAdicionarProduto(produto)}
          >

            <span className="produto-icone">
              {produto.categoria.toLowerCase().includes('bebida')
                ? '🥤'
                : '🍟'}
            </span>

            <strong>{produto.nome}</strong>

            <span>{moeda(produto.preco)}</span>

            <small>+ Adicionar</small>

          </button>
        ))}

      </div>

      {!carregando && !erro && !comandaSelecionada && (
        <p className="aviso-selecao">
          Selecione ou abra uma comanda para lançar produtos.
        </p>
      )}

      {!carregando && !erro && produtosFiltrados.length === 0 && (
        <p className="aviso-selecao">
          Nenhum produto encontrado.
        </p>
      )}

    </section>
  )
}

export default CatalogoProdutos

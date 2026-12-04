
import { useEffect, useState } from 'react'
import { useAuth } from './AuthContext.jsx'
import { api } from '../Services/api.js'
import '../Css/Garcom.css'

function Garcom() {
  const { sessao } = useAuth()

  const [caixa, setCaixa] = useState(null)
  const [comandas, setComandas] = useState([])
  const [produtos, setProdutos] = useState([])
  const [comandaSelecionada, setComandaSelecionada] = useState(null)

  const [nomeCliente, setNomeCliente] = useState('')
  const [busca, setBusca] = useState('')
  const [categoriaSelecionada, setCategoriaSelecionada] = useState('Todas')

  const [carregando, setCarregando] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')
  const [mensagem, setMensagem] = useState('')

  function mapearComanda(comanda) {
    return {
      id: comanda.id,
      nome: comanda.nome_cliente || `Comanda ${comanda.numero}`,
      status: comanda.status,
      criadaEm: comanda.criada_em,
      itens: (comanda.itens_comanda || []).map(item => ({
        id: item.id,
        produtoId: item.produto_id,
        nome: item.nome_produto,
        preco: Number(item.preco_unitario),
        quantidade: Number(item.quantidade),
      })),
    }
  }

  async function carregarComandas(caixaId) {
    const resposta = await api.listarComandas(caixaId)
    const lista = Array.isArray(resposta) ? resposta : []

    setComandas(lista.map(mapearComanda))
  }

  async function carregarProdutos() {
    const resposta = await api.listarProdutos()

    const lista = Array.isArray(resposta)
      ? resposta
      : resposta?.data || []

    setProdutos(
      lista
        .filter(produto => produto.ativo !== false)
        .map(produto => ({
          id: produto.id,
          nome: produto.nome,
          categoria: produto.categoria || 'Outros',
          preco: Number(produto.preco_venda ?? produto.preco ?? 0),
        }))
    )
  }

  async function carregarDados() {
    try {
      setCarregando(true)
      setErro('')

      const respostaCaixa = await api.consultarCaixaAberto()

      const caixaEncontrado = Array.isArray(respostaCaixa)
        ? respostaCaixa[0] || null
        : respostaCaixa

      setCaixa(caixaEncontrado)

      if (!caixaEncontrado) {
        setComandas([])
        await carregarProdutos()
        return
      }

      await Promise.all([
        carregarComandas(caixaEncontrado.id),
        carregarProdutos(),
      ])
    } catch (error) {
      console.error(error)
      setErro(error.message || 'Não foi possível carregar os dados.')
    } finally {
      setCarregando(false)
    }
  }

  useEffect(() => {
    carregarDados()
  }, [])

  const comandasAbertas = comandas.filter(
    comanda => comanda.status === 'aberta'
  )

  const selecionada = comandasAbertas.find(
    comanda => String(comanda.id) === String(comandaSelecionada)
  )

  const categorias = [
    'Todas',
    ...new Set(produtos.map(produto => produto.categoria)),
  ]

  const produtosFiltrados = produtos.filter(produto => {
    const correspondeBusca = produto.nome
      .toLowerCase()
      .includes(busca.toLowerCase())

    const correspondeCategoria =
      categoriaSelecionada === 'Todas' ||
      produto.categoria === categoriaSelecionada

    return correspondeBusca && correspondeCategoria
  })

  function formatarMoeda(valor) {
    return Number(valor || 0).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    })
  }

  async function abrirComanda() {
    if (!caixa) return

    try {
      setSalvando(true)
      setErro('')
      setMensagem('')

      const resposta = await api.criarComanda(
        caixa.id,
        nomeCliente.trim()
      )

      const novaComanda = Array.isArray(resposta)
        ? resposta[0]
        : resposta

      await carregarComandas(caixa.id)

      if (novaComanda?.id) {
        setComandaSelecionada(novaComanda.id)
      }

      setNomeCliente('')
      setMensagem('Comanda criada com sucesso!')
    } catch (error) {
      console.error(error)
      setErro(error.message || 'Não foi possível abrir a comanda.')
    } finally {
      setSalvando(false)
    }
  }

  async function adicionarProduto(produto) {
    if (!selecionada || salvando) return

    try {
      setSalvando(true)
      setErro('')
      setMensagem('')

      const itemExistente = selecionada.itens.find(
        item => String(item.produtoId) === String(produto.id)
      )

      if (itemExistente) {
        await api.atualizarItem(
          itemExistente.id,
          itemExistente.quantidade + 1
        )
      } else {
        await api.adicionarItem(
          selecionada.id,
          produto.id,
          1
        )
      }

      await carregarComandas(caixa.id)
      setMensagem(`${produto.nome} adicionado à comanda!`)
    } catch (error) {
      console.error(error)
      setErro(error.message || 'Não foi possível adicionar o produto.')
    } finally {
      setSalvando(false)
    }
  }

  const totalComanda = selecionada
    ? selecionada.itens.reduce(
        (total, item) => total + item.preco * item.quantidade,
        0
      )
    : 0

  if (carregando) {
    return (
      <main className="garcom-container">
        <div className="garcom-estado">
          Carregando atendimento...
        </div>
      </main>
    )
  }

  if (erro && !caixa) {
    return (
      <main className="garcom-container">
        <div className="garcom-estado">
          <h2>Não foi possível carregar o sistema</h2>
          <p>{erro}</p>
          <button onClick={carregarDados}>Tentar novamente</button>
        </div>
      </main>
    )
  }

  return (
    <main className="garcom-container">
      <header className="garcom-header">
        <div>
          <span className="garcom-marca">SERRAVERDE</span>
          <h1>Área do garçom</h1>
          <p>Olá, {sessao?.nome || 'Garçom'}!</p>
        </div>

        <div className="garcom-status">
          <span className={caixa ? 'status-aberto' : 'status-fechado'} />
          {caixa ? 'Caixa aberto' : 'Caixa fechado'}
        </div>
      </header>

      {erro && (
        <div className="garcom-aviso erro">
          {erro}
        </div>
      )}

      {mensagem && (
        <div className="garcom-aviso sucesso">
          {mensagem}
        </div>
      )}

      {!caixa ? (
        <section className="garcom-sem-caixa">
          <span>💰</span>
          <h2>Nenhum caixa aberto</h2>
          <p>
            Aguarde o caixa ser aberto para começar a registrar os pedidos.
          </p>
          <button onClick={carregarDados}>Atualizar</button>
        </section>
      ) : (
        <>
          <section className="garcom-nova-comanda">
            <div>
              <h2>Nova comanda</h2>
              <p>Informe o nome do cliente ou da mesa.</p>
            </div>

            <div className="garcom-campo-comanda">
              <input
                value={nomeCliente}
                onChange={e => setNomeCliente(e.target.value)}
                placeholder="Ex.: Mesa 01 ou João"
                onKeyDown={e => {
                  if (e.key === 'Enter') abrirComanda()
                }}
              />

              <button
                onClick={abrirComanda}
                disabled={salvando}
              >
                {salvando ? 'Aguarde...' : '+ Criar comanda'}
              </button>
            </div>
          </section>

          <section className="garcom-layout">
            <aside className="garcom-painel-comandas">
              <div className="garcom-titulo-secao">
                <h2>Comandas abertas</h2>
                <span>{comandasAbertas.length}</span>
              </div>

              {comandasAbertas.length === 0 ? (
                <p className="garcom-vazio">
                  Nenhuma comanda aberta.
                </p>
              ) : (
                <div className="garcom-lista-comandas">
                  {comandasAbertas.map(comanda => (
                    <button
                      key={comanda.id}
                      className={`garcom-comanda ${
                        String(comandaSelecionada) === String(comanda.id)
                          ? 'selecionada'
                          : ''
                      }`}
                      onClick={() => setComandaSelecionada(comanda.id)}
                    >
                      <div>
                        <strong>{comanda.nome}</strong>
                        <small>{comanda.itens.length} tipos de produto</small>
                      </div>

                      <span>
                        {formatarMoeda(
                          comanda.itens.reduce(
                            (total, item) =>
                              total + item.preco * item.quantidade,
                            0
                          )
                        )}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </aside>

            <section className="garcom-catalogo">
              <div className="garcom-titulo-secao">
                <h2>Produtos</h2>
              </div>

              <input
                className="garcom-busca"
                placeholder="Buscar produto..."
                value={busca}
                onChange={e => setBusca(e.target.value)}
              />

              <div className="garcom-categorias">
                {categorias.map(categoria => (
                  <button
                    key={categoria}
                    className={
                      categoriaSelecionada === categoria ? 'ativa' : ''
                    }
                    onClick={() => setCategoriaSelecionada(categoria)}
                  >
                    {categoria}
                  </button>
                ))}
              </div>

              {!selecionada && (
                <p className="garcom-dica">
                  Selecione uma comanda para adicionar produtos.
                </p>
              )}

              <div className="garcom-lista-produtos">
                {produtosFiltrados.map(produto => (
                  <button
                    key={produto.id}
                    className="garcom-produto"
                    disabled={!selecionada || salvando}
                    onClick={() => adicionarProduto(produto)}
                  >
                    <span className="produto-icone">🍽️</span>
                    <span className="produto-info">
                      <strong>{produto.nome}</strong>
                      <small>{produto.categoria}</small>
                    </span>
                    <strong>{formatarMoeda(produto.preco)}</strong>
                    <span className="produto-adicionar">+</span>
                  </button>
                ))}

                {produtosFiltrados.length === 0 && (
                  <p className="garcom-vazio">
                    Nenhum produto encontrado.
                  </p>
                )}
              </div>
            </section>

            <aside className="garcom-resumo">
              <div className="garcom-titulo-secao">
                <h2>Pedido atual</h2>
              </div>

              {!selecionada ? (
                <p className="garcom-vazio">
                  Selecione uma comanda para visualizar o pedido.
                </p>
              ) : (
                <>
                  <div className="garcom-resumo-nome">
                    <strong>{selecionada.nome}</strong>
                    <small>Comanda em aberto</small>
                  </div>

                  {selecionada.itens.length === 0 ? (
                    <p className="garcom-vazio">
                      Ainda não há produtos nesta comanda.
                    </p>
                  ) : (
                    <div className="garcom-itens">
                      {selecionada.itens.map(item => (
                        <div className="garcom-item" key={item.id}>
                          <div>
                            <strong>{item.nome}</strong>
                            <small>
                              {item.quantidade} x {formatarMoeda(item.preco)}
                            </small>
                          </div>

                          <strong>
                            {formatarMoeda(item.preco * item.quantidade)}
                          </strong>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="garcom-total">
                    <span>Total parcial</span>
                    <strong>{formatarMoeda(totalComanda)}</strong>
                  </div>
                </>
              )}
            </aside>
          </section>
        </>
      )}
    </main>
  )
}

export default Garcom

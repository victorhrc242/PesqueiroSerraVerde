
import { useEffect, useRef, useState } from 'react'
import { useAuth } from './AuthContext.jsx'
import { api } from '../Services/api.js'
import '../Css/Garcom.css'

function Garcom() {
  const { sessao } = useAuth()

  const [caixa, setCaixa] = useState(null)
  const [comandas, setComandas] = useState([])
  const [produtos, setProdutos] = useState([])
  const [comandaSelecionada, setComandaSelecionada] = useState(null)

  // Cada comanda mantém seu próprio pedido temporário.
  const [rascunhos, setRascunhos] = useState({})

  const [nomeCliente, setNomeCliente] = useState('')
  const [busca, setBusca] = useState('')
  const [categoriaSelecionada, setCategoriaSelecionada] = useState('Todas')

  const [carregando, setCarregando] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')
  const [mensagem, setMensagem] = useState('')

  // Controla as consultas automáticas para evitar sobreposição.
  const atualizacaoEmAndamento = useRef(false)

  function mapearComanda(comanda) {
    return {
      id: comanda.id,
      numero: comanda.numero,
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

  // Carregamento inicial.
  useEffect(() => {
    carregarDados()
  }, [])

  // Atualização automática das comandas a cada 3 segundos.
  useEffect(() => {
    if (!caixa?.id || salvando) return

    let ativo = true

    async function atualizarComandasAutomaticamente() {
      if (!ativo || atualizacaoEmAndamento.current) return

      atualizacaoEmAndamento.current = true

      try {
        const resposta = await api.listarComandas(caixa.id)

        if (!ativo) return

        const lista = Array.isArray(resposta) ? resposta : []

        setComandas(lista.map(mapearComanda))
      } catch (error) {
        console.error('Erro ao atualizar comandas:', error)
      } finally {
        atualizacaoEmAndamento.current = false
      }
    }

    const intervalo = setInterval(() => {
      atualizarComandasAutomaticamente()
    }, 3000)

    return () => {
      ativo = false
      clearInterval(intervalo)
    }
  }, [caixa?.id, salvando])

  const comandasAbertas = comandas.filter(
    comanda => comanda.status === 'aberta'
  )

  const selecionada = comandasAbertas.find(
    comanda => String(comanda.id) === String(comandaSelecionada)
  )

  const pedidoAtual = selecionada
    ? rascunhos[String(selecionada.id)] || []
    : []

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

  const totalPedido = pedidoAtual.reduce(
    (total, item) => total + item.preco * item.quantidade,
    0
  )

  function formatarMoeda(valor) {
    return Number(valor || 0).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    })
  }

  function abrirTelaPedido(comandaId) {
    setComandaSelecionada(comandaId)
    setBusca('')
    setCategoriaSelecionada('Todas')
    setErro('')
    setMensagem('')
  }

  function voltarComandas() {
    setComandaSelecionada(null)
    setErro('')
    setMensagem('')
  }

  async function abrirComanda() {
    if (!caixa || salvando) return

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

      setNomeCliente('')

      if (novaComanda?.id) {
        setRascunhos(anterior => ({
          ...anterior,
          [String(novaComanda.id)]: [],
        }))
      }

      setMensagem('Comanda criada com sucesso!')
    } catch (error) {
      console.error(error)
      setErro(error.message || 'Não foi possível abrir a comanda.')
    } finally {
      setSalvando(false)
    }
  }

  function adicionarProduto(produto) {
    if (!selecionada || salvando) return

    const chave = String(selecionada.id)

    setRascunhos(anterior => {
      const pedido = anterior[chave] || []

      const existente = pedido.find(
        item => String(item.produtoId) === String(produto.id)
      )

      const atualizado = existente
        ? pedido.map(item =>
            String(item.produtoId) === String(produto.id)
              ? { ...item, quantidade: item.quantidade + 1 }
              : item
          )
        : [
            ...pedido,
            {
              produtoId: produto.id,
              nome: produto.nome,
              categoria: produto.categoria,
              preco: produto.preco,
              quantidade: 1,
            },
          ]

      return {
        ...anterior,
        [chave]: atualizado,
      }
    })

    setErro('')
    setMensagem('')
  }

  function alterarQuantidade(produtoId, variacao) {
    if (!selecionada || salvando) return

    const chave = String(selecionada.id)

    setRascunhos(anterior => {
      const pedido = anterior[chave] || []

      const atualizado = pedido
        .map(item =>
          String(item.produtoId) === String(produtoId)
            ? { ...item, quantidade: item.quantidade + variacao }
            : item
        )
        .filter(item => item.quantidade > 0)

      return {
        ...anterior,
        [chave]: atualizado,
      }
    })
  }

  async function finalizarPedido() {
    if (!selecionada || pedidoAtual.length === 0 || salvando) return

    const itensParaEnviar = [...pedidoAtual]

    try {
      setSalvando(true)
      setErro('')
      setMensagem('')

      for (const item of itensParaEnviar) {
        const existente = selecionada.itens.find(
          produto =>
            String(produto.produtoId) === String(item.produtoId)
        )

        if (existente) {
          await api.atualizarItem(
            existente.id,
            existente.quantidade + item.quantidade
          )
        } else {
          await api.adicionarItem(
            selecionada.id,
            item.produtoId,
            item.quantidade
          )
        }

        // Retira do rascunho somente o item que foi enviado.
        const chave = String(selecionada.id)

        setRascunhos(anterior => ({
          ...anterior,
          [chave]: (anterior[chave] || []).filter(
            produto =>
              String(produto.produtoId) !== String(item.produtoId)
          ),
        }))
      }

      await carregarComandas(caixa.id)

      setComandaSelecionada(null)
      setMensagem('Pedido enviado para a comanda com sucesso!')
    } catch (error) {
      console.error(error)
      setErro(
        error.message ||
        'Não foi possível enviar todo o pedido. Confira os itens restantes.'
      )
    } finally {
      setSalvando(false)
    }
  }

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
      ) : !selecionada ? (
        // TELA 1: LISTA DE COMANDAS
        <section className="garcom-tela-comandas">
          <div className="garcom-introducao">
            <div>
              <h2>Comandas abertas</h2>
              <p>Selecione uma comanda para iniciar um pedido.</p>
            </div>

            <span className="garcom-contador">
              {comandasAbertas.length}
            </span>
          </div>

          <section className="garcom-nova-comanda">
            <div>
              <h3>Nova comanda</h3>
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

          {comandasAbertas.length === 0 ? (
            <div className="garcom-sem-comandas">
              <span>📋</span>
              <h3>Nenhuma comanda aberta</h3>
              <p>
                Crie uma nova comanda para começar o atendimento.
              </p>
            </div>
          ) : (
            <div className="garcom-grade-comandas">
              {comandasAbertas.map(comanda => {
                const totalRegistrado = comanda.itens.reduce(
                  (total, item) =>
                    total + item.preco * item.quantidade,
                  0
                )

                const pedidoPendente =
                  rascunhos[String(comanda.id)] || []

                const quantidadePendente = pedidoPendente.reduce(
                  (total, item) => total + item.quantidade,
                  0
                )

                return (
                  <button
                    type="button"
                    key={comanda.id}
                    className="garcom-card-comanda"
                    onClick={() => abrirTelaPedido(comanda.id)}
                  >
                    <div className="garcom-card-topo">
                      <span className="garcom-card-icone">📋</span>
                      <span className="garcom-card-seta">›</span>
                    </div>

                    <strong>{comanda.nome}</strong>

                    <small>
                      {comanda.itens.length} tipos de produto registrados
                    </small>

                    <div className="garcom-card-rodape">
                      <span>Na comanda</span>
                      <strong>{formatarMoeda(totalRegistrado)}</strong>
                    </div>

                    {quantidadePendente > 0 && (
                      <span className="garcom-pendente">
                        {quantidadePendente} item(ns) aguardando envio
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          )}
        </section>
      ) : (
        // TELA 2: MONTAGEM DO PEDIDO
        <section className="garcom-tela-pedido">
          <div className="garcom-pedido-cabecalho">
            <button
              type="button"
              className="garcom-voltar"
              onClick={voltarComandas}
              disabled={salvando}
            >
              ← Voltar às comandas
            </button>

            <div>
              <span className="garcom-marca">NOVO ATENDIMENTO</span>
              <h2>{selecionada.nome}</h2>
              <p>Adicione os produtos ao pedido do cliente.</p>
            </div>
          </div>

          <div className="garcom-pedido-layout">
            <section className="garcom-catalogo">
              <div className="garcom-titulo-secao">
                <h3>Produtos</h3>
                <span>{produtosFiltrados.length}</span>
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

              <div className="garcom-lista-produtos">
                {produtosFiltrados.map(produto => (
                  <button
                    type="button"
                    key={produto.id}
                    className="garcom-produto"
                    disabled={salvando}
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
                <h3>Novo pedido</h3>
                <span>{pedidoAtual.reduce(
                  (total, item) => total + item.quantidade,
                  0
                )}</span>
              </div>

              <div className="garcom-resumo-nome">
                <strong>{selecionada.nome}</strong>
                <small>Os itens só serão enviados ao finalizar.</small>
              </div>

              {pedidoAtual.length === 0 ? (
                <p className="garcom-vazio">
                  Nenhum produto adicionado ainda.
                  <br />
                  Escolha os produtos ao lado.
                </p>
              ) : (
                <div className="garcom-itens">
                  {pedidoAtual.map(item => (
                    <div className="garcom-item" key={item.produtoId}>
                      <div className="garcom-item-info">
                        <strong>{item.nome}</strong>
                        <small>
                          {formatarMoeda(item.preco)} cada
                        </small>

                        <div className="garcom-controle-quantidade">
                          <button
                            type="button"
                            onClick={() => alterarQuantidade(item.produtoId, -1)}
                            disabled={salvando}
                            aria-label={`Diminuir ${item.nome}`}
                          >
                            −
                          </button>

                          <strong>{item.quantidade}</strong>

                          <button
                            type="button"
                            onClick={() => alterarQuantidade(item.produtoId, 1)}
                            disabled={salvando}
                            aria-label={`Aumentar ${item.nome}`}
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <strong className="garcom-item-subtotal">
                        {formatarMoeda(item.preco * item.quantidade)}
                      </strong>
                    </div>
                  ))}
                </div>
              )}

              <div className="garcom-total">
                <span>Total do novo pedido</span>
                <strong>{formatarMoeda(totalPedido)}</strong>
              </div>

              <button
                type="button"
                className="garcom-finalizar"
                onClick={finalizarPedido}
                disabled={salvando || pedidoAtual.length === 0}
              >
                {salvando ? 'Enviando pedido...' : '✓ Finalizar pedido'}
              </button>

              <p className="garcom-aviso-rascunho">
                Ao finalizar, os produtos serão registrados na comanda.
              </p>
            </aside>
          </div>
        </section>
      )}
    </main>
  )
}

export default Garcom

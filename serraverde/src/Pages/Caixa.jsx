
import { useEffect, useMemo, useRef, useState } from 'react'

import { api } from '../Services/api.js'

import CaixaHeader from '../Components/Caixa/CaixaHeader.jsx'
import CaixaResumo from '../Components/Caixa/CaixaResumo.jsx'
import CaixaPagamentos from '../Components/Caixa/CaixaPagamentos.jsx'
import ListaComandas from '../Components/Caixa/ListaComandas.jsx'
import CatalogoProdutos from '../Components/Caixa/CatalogoProdutos.jsx'
import ResumoComanda from '../Components/Caixa/ResumoComanda.jsx'
import ModalPagamento from '../Components/Caixa/ModalPagamento.jsx'
import HistoricoVendas from '../Components/Caixa/HistoricoVendas.jsx'
import Navbar from '../Components/Caixa/Navbar.jsx'
import '../Css/Caixa.css'

function Caixa() {
  const [caixa, setCaixa] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [abrindoCaixa, setAbrindoCaixa] = useState(false)
  const [fechandoCaixa, setFechandoCaixa] = useState(false)

  const [erro, setErro] = useState('')
  const [erroOperacao, setErroOperacao] = useState('')

  const [comandas, setComandas] = useState([])
  const [vendas, setVendas] = useState([])
  const [cancelamentos, setCancelamentos] = useState([])

  const [comandaSelecionada, setComandaSelecionada] = useState(null)
  const [nomeCliente, setNomeCliente] = useState('')

  const [modalPagamento, setModalPagamento] = useState(false)
  const [modalAbrirCaixa, setModalAbrirCaixa] = useState(false)
  const [modalFecharCaixa, setModalFecharCaixa] = useState(false)

  const [valorInicial, setValorInicial] = useState('')
  const [valorFinal, setValorFinal] = useState('')

  // Evita consultas automáticas simultâneas
  const atualizacaoEmAndamento = useRef(false)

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

  function mapearVenda(venda) {
    return {
      id: venda.id,
      nome: venda.nome,
      total: Number(venda.total),
      pagamento: venda.forma_pagamento,
      valorRecebido: Number(venda.valor_recebido),
      troco: Number(venda.troco),
      data: venda.criada_em,
      itens: (venda.itens_venda || []).map(item => ({
        id: item.produto_id,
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

    setCancelamentos(
      lista
        .filter(comanda => comanda.status === 'cancelada')
        .map(comanda => ({
          id: comanda.id,
          nome: comanda.nome_cliente || `Comanda ${comanda.numero}`,
          motivo: comanda.motivo_cancelamento || '',
          data: comanda.criada_em,
        }))
    )
  }

  async function carregarVendas(caixaId) {
    const resposta = await api.listarVendasCaixa(caixaId)
    const lista = Array.isArray(resposta) ? resposta : []

    setVendas(lista.map(mapearVenda))
  }

  // Carregamento inicial
  useEffect(() => {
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
          setVendas([])
          setCancelamentos([])
          return
        }

        await Promise.all([
          carregarComandas(caixaEncontrado.id),
          carregarVendas(caixaEncontrado.id),
        ])
      } catch (error) {
        console.error(error)
        setErro(
          error.message || 'Não foi possível carregar os dados do caixa.'
        )
      } finally {
        setCarregando(false)
      }
    }

    carregarDados()
  }, [])

  // Atualização automática das comandas a cada 3 segundos
  useEffect(() => {
    if (!caixa?.id) return

    let ativo = true

    async function atualizarComandas() {
      if (
        !ativo ||
        atualizacaoEmAndamento.current
      ) {
        return
      }

      atualizacaoEmAndamento.current = true

      try {
        await carregarComandas(caixa.id)
      } catch (error) {
        console.error('Erro ao atualizar comandas:', error)
      } finally {
        atualizacaoEmAndamento.current = false
      }
    }

    const intervalo = setInterval(() => {
      atualizarComandas()
    }, 3000)

    return () => {
      ativo = false
      clearInterval(intervalo)
    }
  }, [caixa?.id])

  async function abrirCaixa() {
    const valor = Number(valorInicial.replace(',', '.'))

    if (
      !valorInicial.trim() ||
      !Number.isFinite(valor) ||
      valor < 0
    ) {
      setErroOperacao('Informe um valor inicial válido.')
      return
    }

    try {
      setAbrindoCaixa(true)
      setErro('')
      setErroOperacao('')

      const resposta = await api.abrirCaixa(valor)

      const caixaCriado = Array.isArray(resposta)
        ? resposta[0]
        : resposta

      if (!caixaCriado) {
        throw new Error('A abertura do caixa não retornou os dados esperados.')
      }

      setCaixa(caixaCriado)
      setComandas([])
      setVendas([])
      setCancelamentos([])

      setValorInicial('')
      setModalAbrirCaixa(false)
    } catch (error) {
      console.error(error)
      setErroOperacao(
        error.message || 'Não foi possível abrir o caixa.'
      )
    } finally {
      setAbrindoCaixa(false)
    }
  }

  // Valores utilizados na conferência do fechamento
  const resumoFechamento = useMemo(() => {
    const pagamentos = {
      dinheiro: 0,
      pix: 0,
      credito: 0,
      debito: 0,
    }

    let faturamento = 0

    vendas.forEach(venda => {
      const total = Number(venda.total) || 0
      faturamento += total

      const forma = String(venda.pagamento || '')
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')

      if (forma === 'dinheiro') {
        pagamentos.dinheiro += total
      } else if (forma === 'pix') {
        pagamentos.pix += total
      } else if (
        forma === 'credito' ||
        forma === 'cartao de credito'
      ) {
        pagamentos.credito += total
      } else if (
        forma === 'debito' ||
        forma === 'cartao de debito'
      ) {
        pagamentos.debito += total
      }
    })

    const inicial = Number(
      caixa?.valor_inicial ?? caixa?.valorInicial ?? 0
    )

    const valorEsperado = inicial + pagamentos.dinheiro

    return {
      faturamento,
      quantidadeVendas: vendas.length,
      pagamentos,
      valorInicial: inicial,
      valorEsperado,
    }
  }, [vendas, caixa])

  function abrirModalFechamento() {
    if (!caixa) return

    if (comandas.some(comanda => comanda.status === 'aberta')) {
      setErroOperacao(
        'Não é possível fechar o caixa enquanto existirem comandas abertas.'
      )
      return
    }

    setErroOperacao('')
    setValorFinal('')
    setModalFecharCaixa(true)
  }

  async function confirmarFechamento() {
    if (!caixa) return

    const valor = Number(valorFinal.replace(',', '.'))

    if (
      !valorFinal.trim() ||
      !Number.isFinite(valor) ||
      valor < 0
    ) {
      setErroOperacao('Informe um valor final válido.')
      return
    }

    const diferenca = Math.round(
      (valor - resumoFechamento.valorEsperado) * 100
    ) / 100

    if (diferenca !== 0) {
      setErroOperacao(
        `O valor contado não confere. Diferença: R$ ${Math.abs(diferenca)
          .toFixed(2)
          .replace('.', ',')}.`
      )
      return
    }

    try {
      setFechandoCaixa(true)
      setErroOperacao('')

      await api.fecharCaixa(caixa.id, valor)

      setCaixa(null)
      setComandas([])
      setVendas([])
      setCancelamentos([])
      setComandaSelecionada(null)
      setModalPagamento(false)
      setModalFecharCaixa(false)
      setValorFinal('')

      window.alert('Caixa fechado com sucesso!')
    } catch (error) {
      console.error(error)
      setErroOperacao(
        error.message || 'Não foi possível fechar o caixa.'
      )
    } finally {
      setFechandoCaixa(false)
    }
  }

  const selecionada = comandas.find(
    comanda => String(comanda.id) === String(comandaSelecionada)
  )

  async function abrirComanda() {
    if (!caixa) return

    try {
      setErroOperacao('')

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
    } catch (error) {
      console.error(error)
      setErroOperacao(
        error.message || 'Não foi possível abrir a comanda.'
      )
    }
  }

  async function adicionarProduto(produto) {
    if (!selecionada) return

    try {
      setErroOperacao('')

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
    } catch (error) {
      console.error(error)
      setErroOperacao(
        error.message || 'Não foi possível adicionar o produto.'
      )
    }
  }

  async function alterarQuantidade(itemId, variacao) {
    if (!selecionada) return

    const item = selecionada.itens.find(
      item => String(item.id) === String(itemId)
    )

    if (!item) return

    const novaQuantidade = item.quantidade + variacao

    try {
      setErroOperacao('')

      if (novaQuantidade <= 0) {
        await api.removerItem(item.id)
      } else {
        await api.atualizarItem(item.id, novaQuantidade)
      }

      await carregarComandas(caixa.id)
    } catch (error) {
      console.error(error)
      setErroOperacao(
        error.message || 'Não foi possível alterar o item.'
      )
    }
  }

  async function cancelarComanda() {
    if (!selecionada) return

    const motivo = window.prompt(
      'Informe o motivo do cancelamento:'
    )

    if (!motivo || !motivo.trim()) return

    try {
      setErroOperacao('')

      await api.cancelarComanda(
        selecionada.id,
        motivo.trim()
      )

      await carregarComandas(caixa.id)

      setComandaSelecionada(null)
    } catch (error) {
      console.error(error)
      setErroOperacao(
        error.message || 'Não foi possível cancelar a comanda.'
      )
    }
  }

  function abrirPagamento() {
    if (!selecionada || selecionada.itens.length === 0) return

    setErroOperacao('')
    setModalPagamento(true)
  }

  async function finalizarVenda(dadosPagamento) {
    if (!selecionada) return

    try {
      setErroOperacao('')

      await api.finalizarComanda(
        selecionada.id,
        dadosPagamento.formaPagamento,
        dadosPagamento.valorRecebido
      )

      await Promise.all([
        carregarComandas(caixa.id),
        carregarVendas(caixa.id),
      ])

      setModalPagamento(false)
      setComandaSelecionada(null)
    } catch (error) {
      console.error(error)
      setErroOperacao(
        error.message || 'Não foi possível finalizar a venda.'
      )
    }
  }

  function fecharModalAbrirCaixa() {
    if (abrindoCaixa) return

    setModalAbrirCaixa(false)
    setValorInicial('')
    setErroOperacao('')
  }

  function formatarMoeda(valor) {
    return Number(valor || 0).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    })
  }

  return (
    <div className="caixa-container">
      <Navbar />

      <main className="caixa-page">
        {carregando ? (
          <div className="estado-vazio">
            <p>Consultando o caixa...</p>
          </div>
        ) : erro ? (
          <div className="estado-vazio">
            <p>{erro}</p>
            <button onClick={() => window.location.reload()}>
              Tentar novamente
            </button>
          </div>
        ) : !caixa ? (
          <div className="estado-vazio">
            <span>💰</span>
            <h2>Nenhum caixa aberto</h2>

            <p>
              Abra o caixa informando o valor inicial para começar
              os atendimentos.
            </p>

            <button
              type="button"
              className="btn-abrir-caixa"
              onClick={() => {
                setErroOperacao('')
                setModalAbrirCaixa(true)
              }}
            >
              Abrir caixa
            </button>
          </div>
        ) : (
          <>
            <CaixaHeader
              onFecharCaixa={abrirModalFechamento}
              fechandoCaixa={fechandoCaixa}
            />

            <div className="estado-vazio">
              <p>
                Caixa aberto — valor inicial:{' '}
                {formatarMoeda(
                  caixa.valor_inicial ?? caixa.valorInicial ?? 0
                )}
              </p>
            </div>

            {erroOperacao && !modalAbrirCaixa && !modalFecharCaixa && (
              <div className="aviso-selecao">
                {erroOperacao}
              </div>
            )}

            <CaixaResumo
              comandas={comandas}
              vendas={vendas}
              cancelamentos={cancelamentos}
            />

            <CaixaPagamentos vendas={vendas} />

            <section className="caixa-operacao">
              <ListaComandas
                comandas={comandas}
                selecionada={comandaSelecionada}
                onSelecionar={setComandaSelecionada}
                nomeCliente={nomeCliente}
                setNomeCliente={setNomeCliente}
                onAbrirComanda={abrirComanda}
              />

              <CatalogoProdutos
                comandaSelecionada={selecionada}
                onAdicionarProduto={adicionarProduto}
              />

              <ResumoComanda
                comanda={selecionada}
                onAlterarQuantidade={alterarQuantidade}
                onFinalizar={abrirPagamento}
                onCancelar={cancelarComanda}
              />
            </section>

            <HistoricoVendas vendas={vendas} />

            {modalPagamento && selecionada && (
              <ModalPagamento
                total={selecionada.itens.reduce(
                  (soma, item) =>
                    soma + item.preco * item.quantidade,
                  0
                )}
                onConfirmar={finalizarVenda}
                onFechar={() => setModalPagamento(false)}
              />
            )}
          </>
        )}
      </main>

      {modalAbrirCaixa && (
        <div
          className="modal-overlay"
          onClick={e => {
            if (e.target === e.currentTarget) {
              fecharModalAbrirCaixa()
            }
          }}
        >
          <div
            className="modal-conteudo modal-abrir-caixa"
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-modal-abrir-caixa"
          >
            <button
              type="button"
              className="modal-fechar"
              onClick={fecharModalAbrirCaixa}
              disabled={abrindoCaixa}
              aria-label="Fechar modal"
            >
              ×
            </button>

            <div className="modal-icone">💰</div>

            <h2 id="titulo-modal-abrir-caixa">
              Abrir caixa
            </h2>

            <p>
              Informe o valor inicial disponível no caixa para
              começar os atendimentos.
            </p>

            <label htmlFor="valorInicial">
              Valor inicial (R$)
            </label>

            <input
              id="valorInicial"
              type="text"
              inputMode="decimal"
              placeholder="Ex.: 100,00"
              value={valorInicial}
              onChange={e => setValorInicial(e.target.value)}
              autoFocus
              disabled={abrindoCaixa}
              onKeyDown={e => {
                if (e.key === 'Enter') abrirCaixa()
              }}
            />

            {erroOperacao && (
              <div className="modal-erro">{erroOperacao}</div>
            )}

            <div className="modal-acoes">
              <button
                type="button"
                className="btn-cancelar-modal"
                onClick={fecharModalAbrirCaixa}
                disabled={abrindoCaixa}
              >
                Cancelar
              </button>

              <button
                type="button"
                className="btn-confirmar-modal"
                onClick={abrirCaixa}
                disabled={abrindoCaixa}
              >
                {abrindoCaixa ? 'Abrindo...' : 'Confirmar abertura'}
              </button>
            </div>
          </div>
        </div>
      )}

      {modalFecharCaixa && (
        <div
          className="modal-overlay"
          onClick={e => {
            if (
              e.target === e.currentTarget &&
              !fechandoCaixa
            ) {
              setModalFecharCaixa(false)
              setErroOperacao('')
            }
          }}
        >
          <div
            className="modal-conteudo modal-fechamento-caixa"
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-modal-fechamento"
          >
            <button
              type="button"
              className="modal-fechar"
              onClick={() => {
                setModalFecharCaixa(false)
                setErroOperacao('')
              }}
              disabled={fechandoCaixa}
              aria-label="Fechar modal"
            >
              ×
            </button>

            <div className="modal-icone">📊</div>

            <h2 id="titulo-modal-fechamento">
              Fechamento do caixa
            </h2>

            <p>
              Confira o movimento do caixa antes de confirmar o fechamento.
            </p>

            <div className="fechamento-resumo">
              <div className="fechamento-card destaque">
                <span>Faturamento total</span>
                <strong>
                  {formatarMoeda(resumoFechamento.faturamento)}
                </strong>
              </div>

              <div className="fechamento-card">
                <span>Quantidade de vendas</span>
                <strong>{resumoFechamento.quantidadeVendas}</strong>
              </div>
            </div>

            <h3>Vendas por pagamento</h3>

            <div className="fechamento-pagamentos">
              <div>
                <span>💵 Dinheiro</span>
                <strong>{formatarMoeda(resumoFechamento.pagamentos.dinheiro)}</strong>
              </div>

              <div>
                <span>📱 Pix</span>
                <strong>{formatarMoeda(resumoFechamento.pagamentos.pix)}</strong>
              </div>

              <div>
                <span>💳 Crédito</span>
                <strong>{formatarMoeda(resumoFechamento.pagamentos.credito)}</strong>
              </div>

              <div>
                <span>💳 Débito</span>
                <strong>{formatarMoeda(resumoFechamento.pagamentos.debito)}</strong>
              </div>
            </div>

            <div className="fechamento-conferencia">
              <h3>Conferência do dinheiro</h3>

              <div>
                <span>Valor inicial</span>
                <strong>
                  {formatarMoeda(resumoFechamento.valorInicial)}
                </strong>
              </div>

              <div>
                <span>Vendas em dinheiro</span>
                <strong>
                  + {formatarMoeda(resumoFechamento.pagamentos.dinheiro)}
                </strong>
              </div>

              <div className="valor-esperado">
                <span>Valor esperado no caixa</span>
                <strong>
                  {formatarMoeda(resumoFechamento.valorEsperado)}
                </strong>
              </div>
            </div>

            <div className="campo-valor-final">
              <label htmlFor="valorFinal">
                Valor contado no caixa (R$)
              </label>

              <input
                id="valorFinal"
                type="text"
                inputMode="decimal"
                placeholder="Ex.: 350,00"
                value={valorFinal}
                onChange={e => {
                  setValorFinal(e.target.value)
                  setErroOperacao('')
                }}
                disabled={fechandoCaixa}
                onKeyDown={e => {
                  if (e.key === 'Enter') confirmarFechamento()
                }}
              />
            </div>

            {valorFinal.trim() && Number.isFinite(Number(valorFinal.replace(',', '.'))) && (
              <div className={
                Math.round(
                  (Number(valorFinal.replace(',', '.')) -
                    resumoFechamento.valorEsperado) * 100
                ) === 0
                  ? 'fechamento-status correto'
                  : 'fechamento-status divergente'
              }>
                {Math.round(
                  (Number(valorFinal.replace(',', '.')) -
                    resumoFechamento.valorEsperado) * 100
                ) === 0
                  ? '✓ Valor conferido. Pode fechar o caixa.'
                  : `Diferença: ${formatarMoeda(
                      Number(valorFinal.replace(',', '.')) -
                      resumoFechamento.valorEsperado
                    )}`}
              </div>
            )}

            {erroOperacao && (
              <div className="modal-erro">{erroOperacao}</div>
            )}

            <div className="modal-acoes">
              <button
                type="button"
                className="btn-cancelar-modal"
                onClick={() => {
                  setModalFecharCaixa(false)
                  setErroOperacao('')
                }}
                disabled={fechandoCaixa}
              >
                Voltar
              </button>

              <button
                type="button"
                className="btn-confirmar-modal"
                onClick={confirmarFechamento}
                disabled={fechandoCaixa}
              >
                {fechandoCaixa
                  ? 'Fechando...'
                  : 'Confirmar fechamento'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Caixa

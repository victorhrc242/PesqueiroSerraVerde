
import { useEffect, useState } from 'react'
import { api } from '../Services/api.js'
import Navbar from '../Components/Caixa/Navbar.jsx'

import '../Css/Relatorios.css'

function formatarMoeda(valor) {
  return Number(valor || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  })
}

function formatarDataLocal(data) {
  const ano = data.getFullYear()
  const mes = String(data.getMonth() + 1).padStart(2, '0')
  const dia = String(data.getDate()).padStart(2, '0')

  return `${ano}-${mes}-${dia}`
}

function Relatorios() {
  const hoje = new Date()

  const primeiroDia = new Date(
    hoje.getFullYear(),
    hoje.getMonth(),
    1
  )

  const [inicio, setInicio] = useState(
    formatarDataLocal(primeiroDia)
  )

  const [fim, setFim] = useState(
    formatarDataLocal(hoje)
  )

  const [relatorio, setRelatorio] = useState(null)
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState('')

  async function carregarRelatorio() {
    if (!inicio || !fim) {
      setErro('Selecione as datas do relatório.')
      return
    }

    if (inicio > fim) {
      setErro('A data inicial não pode ser posterior à data final.')
      return
    }

    setCarregando(true)
    setErro('')

    try {
      // Início do primeiro dia selecionado.
      const inicioISO = `${inicio}T00:00:00-03:00`

      // O fim é exclusivo: início do dia seguinte à data final.
      const [ano, mes, dia] = fim.split('-').map(Number)

      const proximoDia = new Date(
        ano,
        mes - 1,
        dia + 1
      )

      const fimISO =
        `${formatarDataLocal(proximoDia)}T00:00:00-03:00`

      const dados = await api.listarRelatorioVendas(
        inicioISO,
        fimISO
      )

      setRelatorio(dados)
    } catch (error) {
      setRelatorio(null)
      setErro(
        error.message || 'Não foi possível carregar o relatório.'
      )
    } finally {
      setCarregando(false)
    }
  }

  useEffect(() => {
    carregarRelatorio()
  }, [])

  const periodoSelecionado = inicio === fim
    ? `Relatório do dia ${inicio.split('-').reverse().join('/')}`
    : `Período de ${inicio.split('-').reverse().join('/')} até ${fim.split('-').reverse().join('/')}`

  return (
    <>
      <Navbar />

      <main className="relatorios-page">

        <header className="relatorios-header">
          <div>
            <span className="relatorios-eyebrow">
              SERRA VERDE / GESTÃO
            </span>

            <h1>Relatórios</h1>

            <p>
              Acompanhe o faturamento, os custos e o desempenho do pesqueiro.
            </p>
          </div>
        </header>

        {/* FILTROS */}

        <section className="relatorios-filtros">

          <div className="filtro-data">
            <label htmlFor="data-inicio">
              Data inicial
            </label>

            <input
              id="data-inicio"
              type="date"
              value={inicio}
              onChange={e => setInicio(e.target.value)}
            />
          </div>

          <div className="filtro-data">
            <label htmlFor="data-fim">
              Data final
            </label>

            <input
              id="data-fim"
              type="date"
              value={fim}
              onChange={e => setFim(e.target.value)}
            />
          </div>

          <button
            type="button"
            onClick={carregarRelatorio}
            disabled={carregando}
          >
            {carregando ? 'Consultando...' : 'Filtrar relatório'}
          </button>

        </section>

        {erro && (
          <div className="relatorio-erro">
            {erro}
          </div>
        )}

        {carregando && (
          <div className="relatorio-vazio">
            Carregando relatório...
          </div>
        )}

        {relatorio && !carregando && (
          <>

            <div className="relatorio-periodo">
              <span>{periodoSelecionado}</span>
              <small>
                Todas as vendas finalizadas no período, independentemente
                da quantidade de caixas abertos.
              </small>
            </div>

            {/* AVISO DE CUSTOS INCOMPLETOS */}

            {!relatorio.lucroCompleto && (
              <div className="relatorio-aviso">
                Existem {relatorio.itensSemCusto} itens vendidos sem
                custo histórico registrado. O lucro e a margem
                do relatório estão incompletos.
              </div>
            )}

            {/* RESUMO FINANCEIRO */}

            <section className="relatorios-resumo">

              <article className="relatorio-card">
                <span>Faturamento</span>

                <strong>
                  {formatarMoeda(relatorio.faturamento)}
                </strong>

                <small>
                  Total de vendas finalizadas
                </small>
              </article>

              <article className="relatorio-card">
                <span>Custo dos produtos</span>

                <strong>
                  {formatarMoeda(relatorio.custoTotal)}
                </strong>

                <small>
                  Custo dos itens vendidos
                </small>
              </article>

              <article className="relatorio-card">
                <span>Lucro bruto</span>

                <strong>
                  {relatorio.lucroCompleto
                    ? formatarMoeda(relatorio.lucroBruto)
                    : 'Incompleto'}
                </strong>

                <small>
                  Faturamento menos custos
                </small>
              </article>

              <article className="relatorio-card">
                <span>Quantidade de vendas</span>

                <strong>
                  {relatorio.quantidadeVendas}
                </strong>

                <small>
                  Vendas no período
                </small>
              </article>

              <article className="relatorio-card">
                <span>Margem de lucro</span>

                <strong>
                  {relatorio.lucroCompleto
                    ? `${Number(relatorio.margemLucro || 0).toFixed(2)}%`
                    : 'Incompleta'}
                </strong>

                <small>
                  Lucro sobre faturamento
                </small>
              </article>

            </section>

            {/* FORMAS DE PAGAMENTO */}

            <section className="relatorios-bloco">

              <div className="relatorios-bloco-header">
                <div>
                  <h2>Formas de pagamento</h2>

                  <p>
                    Distribuição do faturamento por modalidade.
                  </p>
                </div>
              </div>

              <div className="pagamentos-lista">

                {Object.entries(
                  relatorio.formasPagamento || {}
                ).map(([forma, valor]) => (
                  <div
                    className="pagamento-item"
                    key={forma}
                  >
                    <span>{forma}</span>

                    <strong>
                      {formatarMoeda(valor)}
                    </strong>
                  </div>
                ))}

                {Object.keys(
                  relatorio.formasPagamento || {}
                ).length === 0 && (
                  <p>
                    Nenhuma venda encontrada neste período.
                  </p>
                )}

              </div>

            </section>

            {/* DESEMPENHO DOS PRODUTOS */}

            <section className="relatorios-bloco">

              <div className="relatorios-bloco-header">
                <div>
                  <h2>Desempenho dos produtos</h2>

                  <p>
                    Produtos ordenados pelo faturamento.
                  </p>
                </div>
              </div>

              <div className="relatorios-tabela-container">

                <table className="relatorios-tabela">

                  <thead>
                    <tr>
                      <th>Produto</th>
                      <th>Quantidade</th>
                      <th>Faturamento</th>
                      <th>Custo</th>
                      <th>Lucro</th>
                    </tr>
                  </thead>

                  <tbody>

                    {relatorio.produtos?.map(produto => (
                      <tr key={produto.produtoId}>

                        <td>{produto.nome}</td>

                        <td>
                          {produto.quantidadeVendida}
                        </td>

                        <td>
                          {formatarMoeda(produto.faturamento)}
                        </td>

                        <td>
                          {formatarMoeda(produto.custoTotal)}
                        </td>

                        <td>
                          {produto.lucroCompleto
                            ? formatarMoeda(produto.lucro)
                            : 'Incompleto'}
                        </td>

                      </tr>
                    ))}

                    {relatorio.produtos?.length === 0 && (
                      <tr>
                        <td colSpan="5">
                          Nenhum produto vendido neste período.
                        </td>
                      </tr>
                    )}

                  </tbody>

                </table>

              </div>

            </section>

          </>
        )}

        {!relatorio && !carregando && !erro && (
          <div className="relatorio-vazio">
            Selecione um período para consultar os dados.
          </div>
        )}

      </main>
    </>
  )
}

export default Relatorios

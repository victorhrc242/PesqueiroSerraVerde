
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { api } from '../Services/api.js'
import Navbar from '../Components/Caixa/Navbar.jsx'

import '../Css/Dashboard.css'

// ==========================================
// COMUNICADOS MANUAIS
// ==========================================

const AVISOS = [
  // {
  //   id: 1,
  //   titulo: 'Sistema atualizado!',
  //   texto: 'O módulo de relatórios recebeu melhorias.',
  //   data: '29/11/2026'
  // }
]

function Dashboard() {
  const [produtos, setProdutos] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [mostrarPopupEstoque, setMostrarPopupEstoque] = useState(false)

  // ==========================================
  // CARREGAR PRODUTOS
  // ==========================================

  useEffect(() => {
    async function carregarProdutos() {
      try {
        setCarregando(true)
        setErro('')

        const resposta = await api.listarProdutos()
        const lista = Array.isArray(resposta) ? resposta : []

        setProdutos(lista)

        // Identificar produtos sem estoque
        const produtosZerados = lista.filter((produto) => {
          const quantidade = Number(
            produto.quantidade ??
            produto.estoque ??
            produto.estoque_atual ??
            0
          )

          return quantidade <= 0
        })

        // Exibir popup automaticamente
        setMostrarPopupEstoque(produtosZerados.length > 0)

      } catch (error) {
        console.error('Erro ao carregar produtos:', error)
        setErro('Não foi possível consultar os produtos do estoque.')
      } finally {
        setCarregando(false)
      }
    }

    carregarProdutos()
  }, [])

  // ==========================================
  // IDENTIFICAR ALERTAS DE ESTOQUE
  // ==========================================

  const alertasEstoque = produtos
    .map((produto) => {
      const quantidade = Number(
        produto.quantidade ??
        produto.estoque ??
        produto.estoque_atual ??
        0
      )

      const minimo = Number(
        produto.minimo ??
        produto.estoque_minimo ??
        0
      )

      if (quantidade <= 0) {
        return {
          id: produto.id,
          nome: produto.nome,
          quantidade,
          minimo,
          tipo: 'critico',
          titulo: 'Produto sem estoque',
          mensagem: 'É necessário repor este produto.'
        }
      }

      if (quantidade <= minimo) {
        return {
          id: produto.id,
          nome: produto.nome,
          quantidade,
          minimo,
          tipo: 'atencao',
          titulo: 'Estoque baixo',
          mensagem: 'A quantidade disponível atingiu o limite mínimo.'
        }
      }

      return null
    })
    .filter(Boolean)

  const produtosSemEstoque = alertasEstoque.filter(
    (alerta) => alerta.tipo === 'critico'
  ).length

  const produtosEstoqueBaixo = alertasEstoque.filter(
    (alerta) => alerta.tipo === 'atencao'
  ).length

  // ==========================================
  // PRODUTOS SEM ESTOQUE PARA O POPUP
  // ==========================================

  const produtosZerados = produtos.filter((produto) => {
    const quantidade = Number(
      produto.quantidade ??
      produto.estoque ??
      produto.estoque_atual ??
      0
    )

    return quantidade <= 0
  })

  // ==========================================
  // RENDERIZAÇÃO
  // ==========================================

  return (
    <div className="dashboard">

      <Navbar />

      {/* ================================== */}
      {/* POPUP DE PRODUTOS SEM ESTOQUE */}
      {/* ================================== */}

      {mostrarPopupEstoque && (
        <div className="popup-overlay">
          <div
            className="popup-estoque"
            role="dialog"
            aria-modal="true"
            aria-labelledby="popup-estoque-titulo"
          >
            <div className="popup-estoque-header">
              <span className="popup-alerta-icon">!</span>

              <div>
                <h2 id="popup-estoque-titulo">
                  Produtos sem estoque
                </h2>

                <span>
                  {produtosZerados.length} produto(s) precisam de reposição
                </span>
              </div>
            </div>

            <p>
              Atenção! Os seguintes produtos estão sem estoque:
            </p>

            <ul className="popup-estoque-lista">
              {produtosZerados.map((produto) => (
                <li key={produto.id}>
                  <strong>{produto.nome}</strong>
                  <span>Sem estoque</span>
                </li>
              ))}
            </ul>

            <Link
              to="/estoque"
              className="popup-estoque-ver"
              onClick={() => setMostrarPopupEstoque(false)}
            >
              Ver estoque
            </Link>

            <button
              type="button"
              className="popup-estoque-fechar"
              onClick={() => setMostrarPopupEstoque(false)}
            >
              Entendi
            </button>
          </div>
        </div>
      )}

      <main className="dashboard-content">

        <header className="welcome-header">
          <h2>Painel de gestão</h2>

          <p>
            Acompanhe os comunicados e fique atento às situações
            importantes do pesqueiro.
          </p>
        </header>

        {/* ================================== */}
        {/* RESUMO DE ALERTAS */}
        {/* ================================== */}

        <section className="dashboard-alert-summary">

          <div className="alert-summary-card">
            <div className="alert-summary-icon critico">
              <span>!</span>
            </div>

            <div>
              <strong>
                {carregando ? '—' : produtosSemEstoque}
              </strong>
              <p>Produtos sem estoque</p>
            </div>
          </div>

          <div className="alert-summary-card">
            <div className="alert-summary-icon atencao">
              <span>!</span>
            </div>

            <div>
              <strong>
                {carregando ? '—' : produtosEstoqueBaixo}
              </strong>
              <p>Produtos com estoque baixo</p>
            </div>
          </div>

          <div className="alert-summary-card">
            <div className="alert-summary-icon normal">
              <span>✓</span>
            </div>

            <div>
              <strong>
                {carregando
                  ? '—'
                  : alertasEstoque.length === 0
                    ? 'Tudo certo'
                    : 'Atenção'}
              </strong>

              <p>Situação do estoque</p>
            </div>
          </div>

        </section>

        {/* ================================== */}
        {/* ALERTAS AUTOMÁTICOS */}
        {/* ================================== */}

        <section
          className="notice-board"
          aria-labelledby="alertas-titulo"
        >

          <header className="notice-header">
            <div>
              <h3 id="alertas-titulo">Alertas do sistema</h3>
              <p>Notificações automáticas do estoque</p>
            </div>

            <span className="notice-label">
              {alertasEstoque.length} alertas
            </span>
          </header>

          {carregando ? (
            <div className="notice-empty">
              <p>Consultando situação do estoque...</p>
            </div>
          ) : erro ? (
            <div className="notice-empty">
              <h4>Não foi possível carregar os alertas</h4>
              <p>{erro}</p>
            </div>
          ) : alertasEstoque.length === 0 ? (
            <div className="notice-empty">
              <div className="notice-icon">
                <span>✓</span>
              </div>

              <h4>Nenhum alerta de estoque</h4>
              <p>
                Todos os produtos estão com quantidades acima do mínimo.
              </p>
            </div>
          ) : (
            <ul className="notice-list">
              {alertasEstoque.map((alerta) => (
                <li
                  key={alerta.id}
                  className={`notice-item estoque-alerta ${alerta.tipo}`}
                >
                  <div className="alerta-indicador">
                    {alerta.tipo === 'critico' ? '!' : '⚠'}
                  </div>

                  <div className="alerta-conteudo">
                    <h4>
                      {alerta.titulo}: {alerta.nome}
                    </h4>

                    <p>{alerta.mensagem}</p>

                    <span>
                      Disponível: {alerta.quantidade} |
                      Mínimo: {alerta.minimo}
                    </span>
                  </div>

                  <Link to="/estoque" className="alerta-link">
                    Ver estoque
                  </Link>
                </li>
              ))}
            </ul>
          )}

        </section>

        {/* ================================== */}
        {/* COMUNICADOS MANUAIS */}
        {/* ================================== */}

        <section
          className="notice-board"
          aria-labelledby="avisos-titulo"
        >

          <header className="notice-header">
            <div>
              <h3 id="avisos-titulo">Comunicados</h3>
              <p>Novidades, atualizações e informações internas</p>
            </div>

            <span className="notice-label">Informativos</span>
          </header>

          {AVISOS.length === 0 ? (
            <div className="notice-empty">
              <div className="notice-icon">
                <span>i</span>
              </div>
              <h4>ALertas de Estoque Baixo mais visiveis</h4>
              {/* <h4>Nenhum comunicado no momento</h4>
              <p>Quando houver novidades, elas aparecerão aqui.</p> */}
            </div>
          ) : (
            <ul className="notice-list">
              {AVISOS.map((aviso) => (
                <li key={aviso.id} className="notice-item">
                  <div>
                    <h4>{aviso.titulo}</h4>
                    <p>{aviso.texto}</p>
                  </div>

                  <time>{aviso.data}</time>
                </li>
              ))}
            </ul>
          )}

        </section>

      </main>
    </div>
  )
}

export default Dashboard

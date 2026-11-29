
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../Pages/AuthContext.jsx'
import '../../Css/Navbar.css'

function Navbar() {
  const [menuAberto, setMenuAberto] = useState(false)
  const [ajudaAberta, setAjudaAberta] = useState(false)
  const [secaoAjuda, setSecaoAjuda] = useState('inicio')

  const menuRef = useRef(null)
  const botaoRef = useRef(null)

  const navigate = useNavigate()
  const { sessao, sair } = useAuth()

  useEffect(() => {
    if (!menuAberto) return

    function aoClicar(e) {
      if (!menuRef.current?.contains(e.target)) {
        setMenuAberto(false)
      }
    }

    function aoTeclar(e) {
      if (e.key === 'Escape') {
        setMenuAberto(false)
        botaoRef.current?.focus()
      }
    }

    document.addEventListener('mousedown', aoClicar)
    document.addEventListener('keydown', aoTeclar)

    return () => {
      document.removeEventListener('mousedown', aoClicar)
      document.removeEventListener('keydown', aoTeclar)
    }
  }, [menuAberto])

  useEffect(() => {
    if (!ajudaAberta) return

    function aoTeclar(e) {
      if (e.key === 'Escape') {
        setAjudaAberta(false)
      }
    }

    document.addEventListener('keydown', aoTeclar)
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', aoTeclar)
      document.body.style.overflow = ''
    }
  }, [ajudaAberta])

  function handleSair() {
    setMenuAberto(false)
    sair()
    navigate('/', { replace: true })
  }

  const secoes = {
    inicio: {
      titulo: 'Bem-vindo ao PesqueiroSystem!',
      subtitulo: 'Conheça as principais funcionalidades do sistema.',
      conteudo: (
        <>
          <p>
            O PesqueiroSystem foi desenvolvido para facilitar o gerenciamento
            do pesqueiro, reunindo o controle de vendas, comandas, caixa,
            estoque e relatórios.
          </p>

          <div className="help-info-card">
            <span className="help-info-icon">▣</span>
            <div>
              <strong>Caixa</strong>
              <p>Controle de comandas, vendas, pagamentos e fechamento.</p>
            </div>
          </div>

          <div className="help-info-card">
            <span className="help-info-icon">▤</span>
            <div>
              <strong>Estoque</strong>
              <p>Cadastro de produtos, quantidades e movimentações.</p>
            </div>
          </div>

          <div className="help-info-card">
            <span className="help-info-icon">▥</span>
            <div>
              <strong>Relatórios</strong>
              <p>Acompanhamento do faturamento, custos e desempenho dos produtos.</p>
            </div>
          </div>

          <div className="help-info-card">
            <span className="help-info-icon">●</span>
            <div>
              <strong>Perfil</strong>
              <p>Visualização das informações da conta e saída do sistema.</p>
            </div>
          </div>
        </>
      ),
    },

    caixa: {
      titulo: 'Como utilizar o Caixa',
      subtitulo: 'Aprenda a registrar atendimentos e vendas.',
      conteudo: (
        <>
          <h3>1. Abrindo o caixa</h3>
          <p>
            Antes de começar as vendas, abra o caixa informando o valor inicial
            disponível para o expediente.
          </p>

          <h3>2. Criando uma comanda</h3>
          <p>
            Crie uma nova comanda para iniciar um atendimento. Cada comanda
            possui sua própria identificação.
          </p>

          <h3>3. Adicionando produtos</h3>
          <p>
            Selecione os produtos desejados, informe as quantidades e adicione
            os itens à comanda.
          </p>

          <h3>4. Finalizando uma venda</h3>
          <ol>
            <li>Confira os produtos e o valor total.</li>
            <li>Selecione a forma de pagamento.</li>
            <li>Informe o valor recebido, quando necessário.</li>
            <li>Finalize a comanda para registrar a venda.</li>
          </ol>

          <h3>5. Fechando o caixa</h3>
<p>
  No encerramento do expediente, confira o movimento do caixa
  e informe o valor final contado.
</p>

<div className="help-info-card">
  <span className="help-info-icon">💰</span>
  <div>
    <strong>Como conferir o dinheiro do caixa?</strong>
    <p>
      O valor esperado representa somente o dinheiro físico
      que deve estar disponível na gaveta.
    </p>
  </div>
</div>

<div className="help-tip">
  <span>01</span>
  <div>
    <strong>Valor inicial</strong>
    <p>É o dinheiro colocado no caixa no início do expediente.</p>
  </div>
</div>

<div className="help-tip">
  <span>02</span>
  <div>
    <strong>Vendas em dinheiro</strong>
    <p>São somadas ao valor inicial, aumentando o dinheiro esperado na gaveta.</p>
  </div>
</div>

<div className="help-tip">
  <span>03</span>
  <div>
    <strong>Pix e cartões</strong>
    <p>
      Não entram no dinheiro físico do caixa. Os valores de Pix,
      crédito e débito são apresentados separadamente no relatório.
    </p>
  </div>
</div>

<div className="help-warning">
  <strong>Exemplo prático</strong>
  <p>
    Se o caixa começou com R$ 50,00 e recebeu R$ 30,00 em dinheiro,
    o valor esperado será R$ 80,00. Mesmo que tenha recebido
    R$ 100,00 em Pix ou cartão, esses pagamentos não alteram
    o dinheiro esperado na gaveta.
  </p>
  <p>
  Conte as notas e moedas disponíveis e informe o valor real
  no campo <strong>Valor contado no caixa</strong>. O sistema
  fará a conferência e mostrará se existe alguma diferença.
</p>
</div>


        
        </>
      ),
    },

    estoque: {
      titulo: 'Como utilizar o Estoque',
      subtitulo: 'Gerencie os produtos e acompanhe suas quantidades.',
      conteudo: (
        <>
          <h3>1. Cadastrando produtos</h3>
          <ol>
            <li>Selecione a opção de adicionar produto.</li>
            <li>Informe nome e categoria.</li>
            <li>Informe a quantidade disponível.</li>
            <li>Defina o estoque mínimo.</li>
            <li>Informe custo e preço de venda.</li>
            <li>Salve o cadastro.</li>
          </ol>

          <h3>2. Editando produtos</h3>
          <p>
            Utilize a opção de edição para atualizar informações, valores
            ou quantidades do produto.
          </p>

          <h3>3. Registrando movimentações</h3>

          <div className="help-info-card">
            <span className="help-movement entrada">+</span>
            <div>
              <strong>Entrada</strong>
              <p>Registra compras, reposições e devoluções.</p>
            </div>
          </div>

          <div className="help-info-card">
            <span className="help-movement saida">−</span>
            <div>
              <strong>Saída</strong>
              <p>Registra consumo interno, perdas e outras retiradas.</p>
            </div>
          </div>

          <h3>4. Integração com o Caixa</h3>
          <p>
            Quando uma comanda é finalizada, os produtos vendidos são
            descontados automaticamente do estoque.
          </p>

          <h3>5. Histórico</h3>
          <p>
            Consulte o histórico para verificar entradas, saídas,
            quantidades e motivos das movimentações.
          </p>
        </>
      ),
    },

    relatorios: {
      titulo: 'Como utilizar os Relatórios',
      subtitulo: 'Acompanhe os resultados financeiros do pesqueiro.',
      conteudo: (
        <>
          <h3>1. Consultando os resultados</h3>
          <p>
            Acesse o módulo Relatórios para visualizar o desempenho
            financeiro do pesqueiro em determinado período.
          </p>

          <h3>2. Filtrando por período</h3>
          <p>
            Informe a data inicial e a data final para consultar
            as vendas realizadas nesse intervalo.
          </p>

          <h3>3. Indicadores financeiros</h3>
          <ul>
            <li>Faturamento total das vendas.</li>
            <li>Custo dos produtos vendidos.</li>
            <li>Lucro bruto.</li>
            <li>Margem de lucro.</li>
            <li>Quantidade de vendas realizadas.</li>
          </ul>

          <h3>4. Formas de pagamento</h3>
          <p>
            Consulte quanto foi recebido em dinheiro, Pix,
            crédito e débito.
          </p>

          <h3>5. Desempenho dos produtos</h3>
          <p>
            Visualize a quantidade vendida, o faturamento,
            o custo e o lucro de cada produto.
          </p>

          <div className="help-warning">
            <strong>Importante</strong>
            <p>
              O lucro depende do custo histórico registrado
              nos itens vendidos. Vendas antigas sem esse
              registro podem apresentar resultados incompletos.
            </p>
          </div>
        </>
      ),
    },

    cuidados: {
      titulo: 'Dicas importantes',
      subtitulo: 'Alguns cuidados para utilizar o sistema corretamente.',
      conteudo: (
        <>
          <div className="help-tip">
            <span>01</span>
            <div>
              <strong>Confira os produtos</strong>
              <p>Verifique os itens e quantidades antes de registrar movimentações.</p>
            </div>
          </div>

          <div className="help-tip">
            <span>02</span>
            <div>
              <strong>Registre os motivos</strong>
              <p>Utilize o motivo adequado para cada entrada ou saída do estoque.</p>
            </div>
          </div>

          <div className="help-tip">
            <span>03</span>
            <div>
              <strong>Confira os pagamentos</strong>
              <p>Verifique o valor recebido antes de finalizar uma venda.</p>
            </div>
          </div>

          <div className="help-tip">
            <span>04</span>
            <div>
              <strong>Acompanhe o estoque mínimo</strong>
              <p>Observe os produtos que precisam de reposição.</p>
            </div>
          </div>

          <div className="help-tip">
            <span>05</span>
            <div>
              <strong>Confira o caixa</strong>
              <p>Verifique os valores disponíveis antes do fechamento.</p>
            </div>
          </div>
        </>
      ),
    },
  }

  const navegacaoAjuda = [
    { id: 'inicio', nome: 'Visão geral', icone: '⌂' },
    { id: 'caixa', nome: 'Caixa', icone: '$' },
    { id: 'estoque', nome: 'Estoque', icone: '▤' },
    { id: 'relatorios', nome: 'Relatórios', icone: '▥' },
    { id: 'cuidados', nome: 'Dicas importantes', icone: '✓' },
  ]

  return (
    <>
      <nav className="navbar" aria-label="Navegação principal">
        <div className="navbar-container">

          <Link to="/dashboard" className="navbar-brand">
            <div className="brand-logo">PS</div>

            <span className="navbar-nome">
              Pesqueiro<span>System</span>
            </span>
          </Link>

          <div className="navbar-links">
            <NavLink to="/caixa">Caixa</NavLink>
            <NavLink to="/estoque">Estoque</NavLink>
            <NavLink to="/relatorios">Relatórios</NavLink>
          </div>

          <div className="navbar-actions">

            <button
              type="button"
              className="navbar-help-button"
              onClick={() => {
                setMenuAberto(false)
                setSecaoAjuda('inicio')
                setAjudaAberta(true)
              }}
            >
              <span className="help-question">?</span>
              <span className="help-button-text">Como usar?</span>
            </button>

            <div className="navbar-user" ref={menuRef}>
              <button
                ref={botaoRef}
                type="button"
                className="user-avatar"
                aria-label="Menu do usuário"
                aria-haspopup="true"
                aria-expanded={menuAberto}
                onClick={() => setMenuAberto(v => !v)}
              >
                <svg
                  width="23"
                  height="23"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
                </svg>
              </button>

              {menuAberto && (
                <div className="user-menu">
                  <div className="user-menu-info">
                    <strong>{sessao?.nome}</strong>
                    <span>{sessao?.empresa}</span>
                  </div>

                  <div className="user-menu-divider" />

                  <button
                    type="button"
                    className="logout-button"
                    onClick={handleSair}
                  >
                    <span>↪</span>
                    Sair do sistema
                  </button>
                </div>
              )}
            </div>

          </div>
        </div>
      </nav>

      {ajudaAberta && (
        <div
          className="help-overlay"
          onMouseDown={e => {
            if (e.target === e.currentTarget) {
              setAjudaAberta(false)
            }
          }}
        >
          <section
            className="help-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="help-title"
          >
            <header className="help-header">
              <div className="help-header-icon">?</div>

              <div className="help-header-text">
                <span className="help-eyebrow">CENTRAL DE AJUDA</span>
                <h2 id="help-title">Manual do sistema</h2>
                <p>Encontre orientações para utilizar o PesqueiroSystem.</p>
              </div>

              <button
                type="button"
                className="help-close"
                aria-label="Fechar manual"
                onClick={() => setAjudaAberta(false)}
              >
                ×
              </button>
            </header>

            <div className="help-body">

              <aside className="help-sidebar">
                <span className="help-sidebar-title">NAVEGAÇÃO</span>

                {navegacaoAjuda.map(item => (
                  <button
                    key={item.id}
                    type="button"
                    className={`help-tab ${secaoAjuda === item.id ? 'ativo' : ''}`}
                    onClick={() => setSecaoAjuda(item.id)}
                  >
                    <span className="help-tab-icon">{item.icone}</span>
                    {item.nome}
                    {secaoAjuda === item.id && (
                      <span className="help-tab-arrow">›</span>
                    )}
                  </button>
                ))}
              </aside>

              <article className="help-content" key={secaoAjuda}>
                <span className="help-content-label">GUIA DE UTILIZAÇÃO</span>
                <h2>{secoes[secaoAjuda].titulo}</h2>
                <p className="help-subtitle">
                  {secoes[secaoAjuda].subtitulo}
                </p>

                <div className="help-content-divider" />

                {secoes[secaoAjuda].conteudo}
              </article>

            </div>

            <footer className="help-footer">
              <span>PesqueiroSystem · Manual de utilização</span>

              <button
                type="button"
                onClick={() => setAjudaAberta(false)}
              >
                Entendi
              </button>
            </footer>
          </section>
        </div>
      )}
    </>
  )
}

export default Navbar

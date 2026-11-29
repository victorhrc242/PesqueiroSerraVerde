
function CaixaHeader({ onFecharCaixa, fechandoCaixa = false }) {
  return (
    <header className="caixa-header">
      <div>
        <span className="caixa-eyebrow">
          SERRA VERDE / OPERAÇÃO
        </span>

        <h1>Caixa</h1>

        <p>
          Gerenciamento de comandas e vendas do pesqueiro.
        </p>
      </div>

      <div className="caixa-header-acoes">
        <div className="caixa-status">
          <span className="status-dot" />
          Caixa em operação
        </div>

        <button
          type="button"
          className="btn-fechar-caixa"
          onClick={onFecharCaixa}
          disabled={fechandoCaixa}
        >
          {fechandoCaixa ? 'Fechando...' : 'Fechar caixa'}
        </button>
      </div>
    </header>
  )
}

export default CaixaHeader

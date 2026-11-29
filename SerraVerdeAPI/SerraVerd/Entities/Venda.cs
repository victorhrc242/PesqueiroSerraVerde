
namespace SerraVerde.Core.Entities;

public class Venda
{
    public long Id { get; set; }

    public string Nome { get; set; } = string.Empty;

    public decimal Total { get; set; }

    public string? FormaPagamento { get; set; }

    public decimal ValorRecebido { get; set; }

    public decimal Troco { get; set; }

    public string Status { get; set; } = "aberta";

    public string? MotivoCancelamento { get; set; }

    public DateTime CriadaEm { get; set; }

    public DateTime? FinalizadaEm { get; set; }

    public DateTime? CanceladaEm { get; set; }

    // Vínculos com caixa e comanda
    public long? CaixaId { get; set; }

    public long? ComandaId { get; set; }

    public Caixa? Caixa { get; set; }

    public Comanda? Comanda { get; set; }

    // Produtos registrados na venda
    public ICollection<ItemVenda> Itens { get; set; }
        = new List<ItemVenda>();
    public ICollection<MovimentacaoEstoque> Movimentacoes { get; set; }
    = new List<MovimentacaoEstoque>();
}

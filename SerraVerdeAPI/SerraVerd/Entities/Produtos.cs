
namespace SerraVerde.Core.Entities;

public class Produto
{
    public long Id { get; set; }

    public string Nome { get; set; } = string.Empty;

    public string Categoria { get; set; } = string.Empty;

    public int Quantidade { get; set; }

    public int EstoqueMinimo { get; set; }

    public decimal Custo { get; set; }

    public decimal PrecoVenda { get; set; }

    public bool Ativo { get; set; } = true;

    public DateTime CriadoEm { get; set; } = DateTime.UtcNow;

    public ICollection<ItemVenda> ItensVenda { get; set; }
        = new List<ItemVenda>();

    public ICollection<MovimentacaoEstoque> Movimentacoes { get; set; }
        = new List<MovimentacaoEstoque>();
}

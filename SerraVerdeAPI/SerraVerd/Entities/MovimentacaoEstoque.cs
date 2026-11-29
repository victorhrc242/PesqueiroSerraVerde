
namespace SerraVerde.Core.Entities;

public class MovimentacaoEstoque
{
    public long Id { get; set; }

    public long ProdutoId { get; set; }

    public Produto Produto { get; set; } = null!;

    public string Tipo { get; set; } = string.Empty;

    public int Quantidade { get; set; }

    public string Motivo { get; set; } = string.Empty;

    public long? VendaId { get; set; }

    public Venda? Venda { get; set; }

    public DateTime CriadoEm { get; set; } = DateTime.UtcNow;
}

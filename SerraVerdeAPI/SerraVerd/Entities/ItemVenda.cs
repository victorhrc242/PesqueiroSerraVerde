
namespace SerraVerde.Core.Entities;

public class ItemVenda
{
    public long Id { get; set; }

    public long VendaId { get; set; }

    public long ProdutoId { get; set; }

    public string NomeProduto { get; set; } = string.Empty;

    public int Quantidade { get; set; }

    public decimal PrecoUnitario { get; set; }

    public decimal Subtotal { get; set; }

    // Relacionamentos
    public Venda? Venda { get; set; }

    public Produto? Produto { get; set; }
}

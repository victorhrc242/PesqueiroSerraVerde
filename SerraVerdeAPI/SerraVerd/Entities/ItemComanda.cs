
namespace SerraVerde.Core.Entities;

public class ItemComanda
{
    public long Id { get; set; }

    public long ComandaId { get; set; }

    public long ProdutoId { get; set; }

    public string NomeProduto { get; set; } = string.Empty;

    public int Quantidade { get; set; }

    public decimal PrecoUnitario { get; set; }

    public decimal Subtotal { get; set; }

    public DateTime CriadoEm { get; set; }

    // Relacionamentos
    public Comanda? Comanda { get; set; }

    public Produto? Produto { get; set; }
}

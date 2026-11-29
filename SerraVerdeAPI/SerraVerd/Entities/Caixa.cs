
namespace SerraVerde.Core.Entities;

public class Caixa
{
    public long Id { get; set; }

    public decimal ValorInicial { get; set; }

    public decimal? ValorFinal { get; set; }

    public string Status { get; set; } = "aberto";

    public DateTime AbertoEm { get; set; }

    public DateTime? FechadoEm { get; set; }

    // Relacionamentos
    public ICollection<Comanda> Comandas { get; set; }
        = new List<Comanda>();

    public ICollection<Venda> Vendas { get; set; }
        = new List<Venda>();
}


namespace SerraVerde.Core.Entities;

public class Comanda
{
    public long Id { get; set; }

    public long Numero { get; set; }

    public long CaixaId { get; set; }

    public string Status { get; set; } = "aberta";

    public DateTime CriadaEm { get; set; }

    public DateTime? FinalizadaEm { get; set; }

    // Relacionamento com o caixa
    public Caixa? Caixa { get; set; }

    // Itens adicionados à comanda
    public ICollection<ItemComanda> Itens { get; set; }
        = new List<ItemComanda>();

    // Venda gerada ao finalizar a comanda
    public Venda? Venda { get; set; }
}

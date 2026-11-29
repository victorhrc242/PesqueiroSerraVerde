using System.ComponentModel.DataAnnotations;

namespace SerraVerde.Core.DTOs;

public class AdicionarItemComandaDto
{
    [Required]
    public long ProdutoId { get; set; }

    [Range(1, 9999)]
    public int Quantidade { get; set; }
}
using System.ComponentModel.DataAnnotations;

namespace SerraVerde.Core.DTOs;

public class FinalizarComandaDto
{
    [Required]
    public string FormaPagamento { get; set; } = string.Empty;

    [Range(0, 999999999)]
    public decimal ValorRecebido { get; set; }
}
using System.ComponentModel.DataAnnotations;

namespace SerraVerde.Core.DTOs;

public class FecharCaixaDto
{
    [Range(0, 999999999)]
    public decimal ValorFinal { get; set; }
}
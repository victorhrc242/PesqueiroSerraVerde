
using System.ComponentModel.DataAnnotations;

namespace SerraVerde.Core.DTOs;

public class AbrirCaixaDto
{
    [Range(0, 999999999)]
    public decimal ValorInicial { get; set; }
}

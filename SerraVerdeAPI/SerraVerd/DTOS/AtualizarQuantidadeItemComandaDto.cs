using System.ComponentModel.DataAnnotations;

namespace SerraVerde.Core.DTOs;

public class AtualizarQuantidadeItemComandaDto
{
    [Range(1, 9999)]
    public int Quantidade { get; set; }
}

using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace SerraVerde.Core.DTOs;

public class CriarMovimentacaoEstoqueDto
{
    [Required]
    [JsonPropertyName("tipo")]
    public string Tipo { get; set; } = string.Empty;

    [Range(1, int.MaxValue, ErrorMessage = "A quantidade deve ser maior que zero.")]
    [JsonPropertyName("quantidade")]
    public int Quantidade { get; set; }

    [Required]
    [JsonPropertyName("motivo")]
    [StringLength(255)]
    public string Motivo { get; set; } = string.Empty;
}

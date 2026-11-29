
using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace SerraVerde.Core.DTOs;

public class AtualizarProdutoDto
{
    [Required(ErrorMessage = "O nome é obrigatório.")]
    [StringLength(150)]
    [JsonPropertyName("nome")]
    public string Nome { get; set; } = string.Empty;

    [Required(ErrorMessage = "A categoria é obrigatória.")]
    [StringLength(100)]
    [JsonPropertyName("categoria")]
    public string Categoria { get; set; } = string.Empty;

    [Range(0, int.MaxValue)]
    [JsonPropertyName("quantidade")]
    public int Quantidade { get; set; }

    [Range(0, int.MaxValue)]
    [JsonPropertyName("minimo")]
    public int EstoqueMinimo { get; set; }

    [Range(typeof(decimal), "0", "99999999")]
    [JsonPropertyName("custo")]
    public decimal Custo { get; set; }
    [JsonPropertyName("preco_venda")]
    [Range(typeof(decimal), "0", "99999999")]
    public decimal PrecoVenda { get; set; } = 0;
}

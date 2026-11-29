
namespace SerraVerde.Core.DTOs;

public class RelatorioVendasDto
{
    public decimal Faturamento { get; set; }

    public decimal CustoTotal { get; set; }

    public decimal LucroBruto { get; set; }

    public decimal MargemLucro { get; set; }

    public int QuantidadeVendas { get; set; }

    public Dictionary<string, decimal> FormasPagamento { get; set; } = new();

    public List<ProdutoRelatorioDto> Produtos { get; set; } = new();
    public int ItensSemCusto { get; set; }

    public bool LucroCompleto { get; set; }
}


public class ProdutoRelatorioDto
{
    public long ProdutoId { get; set; }
    public string Nome { get; set; } = string.Empty;
    public int QuantidadeVendida { get; set; }
    public decimal Faturamento { get; set; }
    public decimal CustoTotal { get; set; }
    public decimal Lucro { get; set; }
    public bool LucroCompleto { get; set; } = true;
}


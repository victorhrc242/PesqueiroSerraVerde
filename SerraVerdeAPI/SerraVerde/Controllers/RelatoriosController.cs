
using System.Text.Json;
using Microsoft.AspNetCore.Mvc;
using SerraVerde.API.Services;
using SerraVerde.Core.DTOs;

namespace SerraVerde.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class RelatoriosController : ControllerBase
{
    private readonly SupabaseRestService _supabase;

    public RelatoriosController(SupabaseRestService supabase)
    {
        _supabase = supabase;
    }

    [HttpGet("vendas")]
    public async Task<IActionResult> RelatorioVendas(
        [FromQuery] DateTimeOffset inicio,
        [FromQuery] DateTimeOffset fim)
    {
        if (inicio >= fim)
        {
            return BadRequest(new
            {
                mensagem = "A data inicial deve ser anterior à data final."
            });
        }

        try
        {
            var resposta = await _supabase.ListarVendasPeriodoAsync(
                inicio,
                fim
            );

            var conteudo = await resposta.Content.ReadAsStringAsync();

            if (!resposta.IsSuccessStatusCode)
            {
                return StatusCode((int)resposta.StatusCode, conteudo);
            }

            using var documento = JsonDocument.Parse(conteudo);

            var relatorio = new RelatorioVendasDto
            {
                LucroCompleto = true
            };

            var produtos = new Dictionary<long, ProdutoRelatorioDto>();

            foreach (var venda in documento.RootElement.EnumerateArray())
            {
                var total = venda.GetProperty("total").GetDecimal();

                var formaPagamento = venda
                    .GetProperty("forma_pagamento")
                    .GetString() ?? "Não informado";

                relatorio.Faturamento += total;
                relatorio.QuantidadeVendas++;

                if (!relatorio.FormasPagamento.ContainsKey(formaPagamento))
                {
                    relatorio.FormasPagamento[formaPagamento] = 0;
                }

                relatorio.FormasPagamento[formaPagamento] += total;

                if (!venda.TryGetProperty("itens_venda", out var itens))
                    continue;

                foreach (var item in itens.EnumerateArray())
                {
                    var produtoId = item.GetProperty("produto_id").GetInt64();

                    var nome = item.GetProperty("nome_produto").GetString()
                        ?? "Produto sem nome";

                    var quantidade = item.GetProperty("quantidade").GetInt32();
                    var subtotal = item.GetProperty("subtotal").GetDecimal();

                    if (!produtos.TryGetValue(produtoId, out var produto))
                    {
                        produto = new ProdutoRelatorioDto
                        {
                            ProdutoId = produtoId,
                            Nome = nome,
                            LucroCompleto = true
                        };

                        produtos[produtoId] = produto;
                    }

                    produto.QuantidadeVendida += quantidade;
                    produto.Faturamento += subtotal;

                    if (
                        !item.TryGetProperty("custo_unitario", out var custoElement) ||
                        custoElement.ValueKind == JsonValueKind.Null
                    )
                    {
                        relatorio.ItensSemCusto++;
                        relatorio.LucroCompleto = false;
                        produto.LucroCompleto = false;

                        continue;
                    }

                    var custoUnitario = custoElement.GetDecimal();
                    var custoTotal = custoUnitario * quantidade;

                    produto.CustoTotal += custoTotal;
                    produto.Lucro += subtotal - custoTotal;

                    relatorio.CustoTotal += custoTotal;
                }
            }

            relatorio.LucroBruto =
                relatorio.Faturamento - relatorio.CustoTotal;

            if (relatorio.LucroCompleto && relatorio.Faturamento > 0)
            {
                relatorio.MargemLucro =
                    (relatorio.LucroBruto / relatorio.Faturamento) * 100;
            }

            relatorio.Produtos = produtos.Values
                .OrderByDescending(p => p.Faturamento)
                .ToList();

            return Ok(relatorio);
        }
        catch (JsonException)
        {
            return StatusCode(500, new
            {
                mensagem = "Não foi possível interpretar os dados do relatório."
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new
            {
                mensagem = "Erro ao gerar o relatório.",
                detalhe = ex.Message
            });
        }
    }
}

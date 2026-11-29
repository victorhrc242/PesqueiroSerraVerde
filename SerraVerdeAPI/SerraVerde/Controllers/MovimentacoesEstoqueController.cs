
using Microsoft.AspNetCore.Mvc;
using SerraVerde.API.Services;
using SerraVerde.Core.DTOs;

namespace SerraVerde.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MovimentacoesEstoqueController : ControllerBase
{
    private readonly SupabaseRestService _supabase;

    public MovimentacoesEstoqueController(SupabaseRestService supabase)
    {
        _supabase = supabase;
    }

    // GET: api/MovimentacoesEstoque
    [HttpGet]
    public async Task<IActionResult> Listar()
    {
        using var resposta = await _supabase.ListarMovimentacoesAsync();
        var conteudo = await resposta.Content.ReadAsStringAsync();

        return new ContentResult
        {
            StatusCode = (int)resposta.StatusCode,
            Content = conteudo,
            ContentType = "application/json"
        };
    }

    // GET: api/MovimentacoesEstoque/produto/1
    [HttpGet("produto/{produtoId:long}")]
    public async Task<IActionResult> ListarPorProduto(long produtoId)
    {
        using var resposta = await _supabase.ListarMovimentacoesProdutoAsync(produtoId);
        var conteudo = await resposta.Content.ReadAsStringAsync();

        return new ContentResult
        {
            StatusCode = (int)resposta.StatusCode,
            Content = conteudo,
            ContentType = "application/json"
        };
    }

    // POST: api/MovimentacoesEstoque/1
    [HttpPost("{produtoId:long}")]
    public async Task<IActionResult> Criar(
        long produtoId,
        [FromBody] CriarMovimentacaoEstoqueDto movimentacao)
    {
        using var resposta = await _supabase.MovimentarEstoqueAsync(
            produtoId,
            movimentacao
        );

        var conteudo = await resposta.Content.ReadAsStringAsync();

        return new ContentResult
        {
            StatusCode = (int)resposta.StatusCode,
            Content = conteudo,
            ContentType = "application/json"
        };
    }
}

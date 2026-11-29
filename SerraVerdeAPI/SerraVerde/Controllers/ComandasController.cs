
using Microsoft.AspNetCore.Mvc;
using SerraVerde.API.Services;
using SerraVerde.Core.DTOs;

namespace SerraVerde.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ComandasController : ControllerBase
{
    private readonly SupabaseRestService _supabase;

    public ComandasController(SupabaseRestService supabase)
    {
        _supabase = supabase;
    }

    // GET: api/Comandas/caixa/1
    [HttpGet("caixa/{caixaId:long}")]
    public async Task<IActionResult> ListarComandas(long caixaId)
    {
        var resposta = await _supabase.ListarComandasAsync(caixaId);
        return await RetornarResposta(resposta);
    }

    // GET: api/Comandas/1
    [HttpGet("{id:long}")]
    public async Task<IActionResult> BuscarComanda(long id)
    {
        var resposta = await _supabase.BuscarComandaAsync(id);
        return await RetornarResposta(resposta);
    }

    // POST: api/Comandas?caixaId=1&nomeCliente=João
    [HttpPost]
    public async Task<IActionResult> CriarComanda(
        [FromQuery] long caixaId,
        [FromQuery] string? nomeCliente)
    {
        if (caixaId <= 0)
            return BadRequest(new { mensagem = "Informe um caixa válido." });

        if (nomeCliente?.Length > 150)
            return BadRequest(new { mensagem = "O nome deve ter no máximo 150 caracteres." });

        var resposta = await _supabase.CriarComandaAsync(
            caixaId,
            nomeCliente
        );

        return await RetornarResposta(resposta);
    }

    // POST: api/Comandas/1/itens
    [HttpPost("{id:long}/itens")]
    public async Task<IActionResult> AdicionarItem(
        long id,
        [FromBody] AdicionarItemComandaDto dto)
    {
        var resposta = await _supabase.AdicionarItemComandaAsync(id, dto);
        return await RetornarResposta(resposta);
    }

    // PUT: api/Comandas/itens/1
    [HttpPut("itens/{itemId:long}")]
    public async Task<IActionResult> AtualizarQuantidade(
        long itemId,
        [FromBody] AtualizarQuantidadeItemComandaDto dto)
    {
        var resposta = await _supabase.AtualizarQuantidadeItemComandaAsync(
            itemId,
            dto
        );

        return await RetornarResposta(resposta);
    }

    // DELETE: api/Comandas/itens/1
    [HttpDelete("itens/{itemId:long}")]
    public async Task<IActionResult> RemoverItem(long itemId)
    {
        var resposta = await _supabase.RemoverItemComandaAsync(itemId);
        return await RetornarResposta(resposta);
    }

    // POST: api/Comandas/1/cancelar
    [HttpPost("{id:long}/cancelar")]
    public async Task<IActionResult> CancelarComanda(
        long id,
        [FromBody] CancelarComandaRequest dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Motivo))
        {
            return BadRequest(new
            {
                mensagem = "Informe o motivo do cancelamento."
            });
        }

        var resposta = await _supabase.CancelarComandaAsync(
            id,
            dto.Motivo
        );

        return await RetornarResposta(resposta);
    }

    // POST: api/Comandas/1/finalizar
    [HttpPost("{id:long}/finalizar")]
    public async Task<IActionResult> FinalizarComanda(
        long id,
        [FromBody] FinalizarComandaDto dto)
    {
        var resposta = await _supabase.FinalizarComandaAsync(id, dto);
        return await RetornarResposta(resposta);
    }

    private async Task<IActionResult> RetornarResposta(
        HttpResponseMessage resposta)
    {
        var conteudo = await resposta.Content.ReadAsStringAsync();

        return new ContentResult
        {
            Content = conteudo,
            ContentType = "application/json",
            StatusCode = (int)resposta.StatusCode
        };
    }
}

// DTO para receber o motivo do cancelamento
public class CancelarComandaRequest
{
    public string Motivo { get; set; } = string.Empty;
}


using Microsoft.AspNetCore.Mvc;
using SerraVerde.API.Services;
using SerraVerde.Core.DTOs;

namespace SerraVerde.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CaixaController : ControllerBase
{
    private readonly SupabaseRestService _supabase;

    public CaixaController(SupabaseRestService supabase)
    {
        _supabase = supabase;
    }

    // GET: api/Caixa/aberto
    [HttpGet("aberto")]
    public async Task<IActionResult> ConsultarCaixaAberto()
    {
        var resposta = await _supabase.ConsultarCaixaAbertoAsync();
        return await RetornarResposta(resposta);
    }

    // GET: api/Caixa
    [HttpGet]
    public async Task<IActionResult> ListarCaixas()
    {
        var resposta = await _supabase.ListarCaixasAsync();
        return await RetornarResposta(resposta);
    }

    // POST: api/Caixa/abrir
    [HttpPost("abrir")]
    public async Task<IActionResult> AbrirCaixa(
        [FromBody] AbrirCaixaDto dto)
    {
        var resposta = await _supabase.AbrirCaixaAsync(dto);
        return await RetornarResposta(resposta);
    }

    // POST: api/Caixa/{id}/fechar
    [HttpPost("{id:long}/fechar")]
    public async Task<IActionResult> FecharCaixa(
        long id,
        [FromBody] FecharCaixaDto dto)
    {
        var resposta = await _supabase.FecharCaixaAsync(id, dto);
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

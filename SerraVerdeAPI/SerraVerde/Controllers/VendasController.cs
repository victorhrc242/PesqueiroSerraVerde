
using Microsoft.AspNetCore.Mvc;
using SerraVerde.API.Services;

namespace SerraVerde.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class VendasController : ControllerBase
{
    private readonly SupabaseRestService _supabase;

    public VendasController(SupabaseRestService supabase)
    {
        _supabase = supabase;
    }

    // GET: api/Vendas
    [HttpGet]
    public async Task<IActionResult> ListarVendas()
    {
        var resposta = await _supabase.ListarVendasAsync();
        return await RetornarResposta(resposta);
    }

    // GET: api/Vendas/caixa/1
    [HttpGet("caixa/{caixaId:long}")]
    public async Task<IActionResult> ListarVendasCaixa(long caixaId)
    {
        var resposta = await _supabase.ListarVendasCaixaAsync(caixaId);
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

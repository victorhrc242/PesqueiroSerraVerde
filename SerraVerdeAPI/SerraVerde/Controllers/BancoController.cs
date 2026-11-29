
using Microsoft.AspNetCore.Mvc;
using SerraVerde.API.Services;

namespace SerraVerde.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class BancoController : ControllerBase
{
    private readonly SupabaseRestService _supabase;

    public BancoController(SupabaseRestService supabase)
    {
        _supabase = supabase;
    }

    [HttpGet("status")]
    public async Task<IActionResult> VerificarConexao()
    {
        try
        {
            var resposta = await _supabase.ConsultarProdutosAsync();
            var conteudo = await resposta.Content.ReadAsStringAsync();

            return StatusCode(
                (int)resposta.StatusCode,
                new
                {
                    sucesso = resposta.IsSuccessStatusCode,
                    mensagem = resposta.IsSuccessStatusCode
                        ? "Conexão com Supabase realizada!"
                        : "O Supabase retornou um erro.",
                    produtos = resposta.IsSuccessStatusCode
                        ? System.Text.Json.JsonDocument.Parse(conteudo).RootElement
                        : (object?)null,
                    detalhe = resposta.IsSuccessStatusCode
                        ? null
                        : conteudo
                }
            );
        }
        catch (Exception ex)
        {
            return StatusCode(500, new
            {
                sucesso = false,
                mensagem = "Não foi possível acessar o Supabase.",
                erro = ex.Message
            });
        }
    }

    [HttpGet("diagnostico")]
    public async Task<IActionResult> DiagnosticarAcesso()
    {
        try
        {
            var resposta = await _supabase.DiagnosticarAcessoAsync();
            var conteudo = await resposta.Content.ReadAsStringAsync();

            return StatusCode(
                (int)resposta.StatusCode,
                new
                {
                    sucesso = resposta.IsSuccessStatusCode,
                    resultado = conteudo
                }
            );
        }
        catch (Exception ex)
        {
            return StatusCode(500, new
            {
                sucesso = false,
                erro = ex.Message
            });
        }
    }
}

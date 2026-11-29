
using Microsoft.AspNetCore.Mvc;
using SerraVerde.API.Services;
using SerraVerde.Core.DTOs;
using System.Text.Json.Nodes;

namespace SerraVerde.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProdutosController : ControllerBase
{
    private readonly SupabaseRestService _supabase;

    public ProdutosController(SupabaseRestService supabase)
    {
        _supabase = supabase;
    }

    private static JsonNode? AjustarMinimo(JsonNode? produto)
    {
        if (produto is JsonObject obj &&
            obj.ContainsKey("estoque_minimo"))
        {
            var valor = obj["estoque_minimo"]?.DeepClone();

            obj.Remove("estoque_minimo");
            obj["minimo"] = valor;
        }

        return produto;
    }

    private static JsonNode? AjustarLista(string conteudo)
    {
        var json = JsonNode.Parse(conteudo);

        if (json is JsonArray array)
        {
            foreach (var produto in array)
                AjustarMinimo(produto);
        }

        return json;
    }

    [HttpGet]
    public async Task<IActionResult> Listar()
    {
        try
        {
            using var resposta = await _supabase.ListarProdutosAsync();
            var conteudo = await resposta.Content.ReadAsStringAsync();

            if (!resposta.IsSuccessStatusCode)
            {
                return StatusCode((int)resposta.StatusCode, new
                {
                    sucesso = false,
                    mensagem = "Erro ao consultar produtos.",
                    detalhe = conteudo
                });
            }

            return Ok(AjustarLista(conteudo));
        }
        catch (Exception ex)
        {
            return StatusCode(500, new
            {
                sucesso = false,
                mensagem = "Erro interno ao listar produtos.",
                erro = ex.Message
            });
        }
    }

    [HttpPost]
    public async Task<IActionResult> Criar(
        [FromBody] CriarProdutoDto produto)
    {
        try
        {
            using var resposta = await _supabase.CriarProdutoAsync(produto);
            var conteudo = await resposta.Content.ReadAsStringAsync();

            if (!resposta.IsSuccessStatusCode)
            {
                return StatusCode((int)resposta.StatusCode, new
                {
                    sucesso = false,
                    mensagem = "Não foi possível cadastrar o produto.",
                    detalhe = conteudo
                });
            }

            return StatusCode(201, new
            {
                sucesso = true,
                mensagem = "Produto cadastrado com sucesso!",
                produto = AjustarLista(conteudo)?[0]?.DeepClone()
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new
            {
                sucesso = false,
                mensagem = "Erro interno ao cadastrar produto.",
                erro = ex.Message
            });
        }
    }

    [HttpGet("{id:long}")]
    public async Task<IActionResult> Buscar(long id)
    {
        if (id <= 0)
            return BadRequest(new { mensagem = "ID inválido." });

        using var resposta = await _supabase.BuscarProdutoAsync(id);
        var conteudo = await resposta.Content.ReadAsStringAsync();

        if (!resposta.IsSuccessStatusCode)
            return StatusCode((int)resposta.StatusCode, conteudo);

        var lista = AjustarLista(conteudo) as JsonArray;

        if (lista == null || lista.Count == 0)
            return NotFound(new { mensagem = "Produto não encontrado." });

        return Ok(lista[0]?.DeepClone());
    }

    [HttpPut("{id:long}")]
    public async Task<IActionResult> Atualizar(
        long id,
        [FromBody] AtualizarProdutoDto produto)
    {
        if (id <= 0)
            return BadRequest(new { mensagem = "ID inválido." });

        using var resposta = await _supabase.AtualizarProdutoAsync(id, produto);
        var conteudo = await resposta.Content.ReadAsStringAsync();

        if (!resposta.IsSuccessStatusCode)
            return StatusCode((int)resposta.StatusCode, conteudo);

        var lista = AjustarLista(conteudo) as JsonArray;

        if (lista == null || lista.Count == 0)
            return NotFound(new
            {
                mensagem = "Produto não encontrado ou inativo."
            });

        return Ok(new
        {
            sucesso = true,
            mensagem = "Produto atualizado com sucesso!",
            produto = lista[0]?.DeepClone()
        });
    }

    [HttpDelete("{id:long}")]
    public async Task<IActionResult> Inativar(long id)
    {
        if (id <= 0)
            return BadRequest(new { mensagem = "ID inválido." });

        using var resposta = await _supabase.InativarProdutoAsync(id);
        var conteudo = await resposta.Content.ReadAsStringAsync();

        if (!resposta.IsSuccessStatusCode)
            return StatusCode((int)resposta.StatusCode, conteudo);

        using var json = System.Text.Json.JsonDocument.Parse(conteudo);

        if (json.RootElement.GetArrayLength() == 0)
            return NotFound(new
            {
                mensagem = "Produto não encontrado ou já inativo."
            });

        return Ok(new
        {
            sucesso = true,
            mensagem = "Produto inativado com sucesso!"
        });
    }
}


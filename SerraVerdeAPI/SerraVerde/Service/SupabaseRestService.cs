
using System.Net.Http.Headers;
using System.Net.Http.Json;
using SerraVerde.Core.DTOs;

namespace SerraVerde.API.Services;

public class SupabaseRestService
{
    private readonly HttpClient _httpClient;

    public SupabaseRestService(
        HttpClient httpClient,
        IConfiguration configuration)
    {
        _httpClient = httpClient;

        var url = configuration["Supabase:Url"];
        var secretKey = configuration["Supabase:SecretKey"];

        if (string.IsNullOrWhiteSpace(url) ||
            string.IsNullOrWhiteSpace(secretKey))
        {
            throw new InvalidOperationException(
                "As configurações do Supabase não foram encontradas."
            );
        }

        _httpClient.BaseAddress = new Uri(
            $"{url.TrimEnd('/')}/rest/v1/"
        );

        if (!_httpClient.DefaultRequestHeaders.Contains("apikey"))
        {
            _httpClient.DefaultRequestHeaders.Add("apikey", secretKey);
        }

        if (!_httpClient.DefaultRequestHeaders.Accept.Any(
            h => h.MediaType == "application/json"))
        {
            _httpClient.DefaultRequestHeaders.Accept.Add(
                new MediaTypeWithQualityHeaderValue("application/json")
            );
        }
    }

    // =========================
    // PRODUTOS
    // =========================

    public async Task<HttpResponseMessage> ConsultarProdutosAsync()
    {
        return await _httpClient.GetAsync(
            "produtos?select=id,nome,categoria,quantidade&limit=10"
        );
    }

    public async Task<HttpResponseMessage> ListarProdutosAsync()
    {
        return await _httpClient.GetAsync(
            "produtos?ativo=eq.true&select=*&order=id.asc"
        );
    }

    public async Task<HttpResponseMessage> CriarProdutoAsync(
        CriarProdutoDto produto)
    {
        var dados = new
        {
            nome = produto.Nome,
            categoria = produto.Categoria,
            quantidade = produto.Quantidade,
            estoque_minimo = produto.EstoqueMinimo,
            custo = produto.Custo,
            preco_venda = produto.PrecoVenda,
            ativo = true,
            criado_em = DateTime.UtcNow
        };

        using var requisicao = new HttpRequestMessage(
            HttpMethod.Post,
            "produtos"
        );

        requisicao.Headers.TryAddWithoutValidation(
            "Prefer",
            "return=representation"
        );

        requisicao.Content = JsonContent.Create(dados);

        return await _httpClient.SendAsync(requisicao);
    }

    public async Task<HttpResponseMessage> BuscarProdutoAsync(long id)
    {
        return await _httpClient.GetAsync(
            $"produtos?id=eq.{id}&ativo=eq.true&select=*&limit=1"
        );
    }

    public async Task<HttpResponseMessage> AtualizarProdutoAsync(
        long id,
        AtualizarProdutoDto produto)
    {
        var dados = new
        {
            nome = produto.Nome,
            categoria = produto.Categoria,
            quantidade = produto.Quantidade,
            estoque_minimo = produto.EstoqueMinimo,
            custo = produto.Custo,
            preco_venda = produto.PrecoVenda
        };

        using var requisicao = new HttpRequestMessage(
            HttpMethod.Patch,
            $"produtos?id=eq.{id}&ativo=eq.true"
        );

        requisicao.Headers.TryAddWithoutValidation(
            "Prefer",
            "return=representation"
        );

        requisicao.Content = JsonContent.Create(dados);

        return await _httpClient.SendAsync(requisicao);
    }

    public async Task<HttpResponseMessage> InativarProdutoAsync(long id)
    {
        var dados = new { ativo = false };

        using var requisicao = new HttpRequestMessage(
            HttpMethod.Patch,
            $"produtos?id=eq.{id}&ativo=eq.true"
        );

        requisicao.Headers.TryAddWithoutValidation(
            "Prefer",
            "return=representation"
        );

        requisicao.Content = JsonContent.Create(dados);

        return await _httpClient.SendAsync(requisicao);
    }

    // =========================
    // MOVIMENTAÇÕES DE ESTOQUE
    // =========================

    public async Task<HttpResponseMessage> ListarMovimentacoesAsync()
    {
        return await _httpClient.GetAsync(
            "movimentacoes_estoque?select=*&order=criado_em.desc"
        );
    }

    public async Task<HttpResponseMessage> ListarMovimentacoesProdutoAsync(
        long produtoId)
    {
        return await _httpClient.GetAsync(
            $"movimentacoes_estoque?produto_id=eq.{produtoId}&select=*&order=criado_em.desc"
        );
    }


    public async Task<HttpResponseMessage> MovimentarEstoqueAsync(
        long produtoId,
        CriarMovimentacaoEstoqueDto movimentacao)
    {
        var tipo = movimentacao.Tipo.Trim();

        if (tipo.Equals("Entrada", StringComparison.OrdinalIgnoreCase))
            tipo = "Entrada";
        else if (
            tipo.Equals("Saída", StringComparison.OrdinalIgnoreCase) ||
            tipo.Equals("Saida", StringComparison.OrdinalIgnoreCase))
            tipo = "Saida";

        var dados = new
        {
            p_produto_id = produtoId,
            p_tipo = tipo,
            p_quantidade = movimentacao.Quantidade,
            p_motivo = movimentacao.Motivo
        };

        return await _httpClient.PostAsJsonAsync(
            "rpc/movimentar_estoque",
            dados
        );
    }


    // =========================
    // CAIXA
    // =========================

    public async Task<HttpResponseMessage> ConsultarCaixaAbertoAsync()
    {
        return await _httpClient.GetAsync(
            "caixas?status=eq.aberto&select=*&order=aberto_em.desc&limit=1"
        );
    }

    public async Task<HttpResponseMessage> AbrirCaixaAsync(
        AbrirCaixaDto caixa)
    {
        var dados = new
        {
            p_valor_inicial = caixa.ValorInicial
        };

        return await _httpClient.PostAsJsonAsync(
            "rpc/abrir_caixa",
            dados
        );
    }

    public async Task<HttpResponseMessage> FecharCaixaAsync(
        long caixaId,
        FecharCaixaDto caixa)
    {
        var dados = new
        {
            p_caixa_id = caixaId,
            p_valor_final = caixa.ValorFinal
        };

        return await _httpClient.PostAsJsonAsync(
            "rpc/fechar_caixa",
            dados
        );
    }

    public async Task<HttpResponseMessage> ListarCaixasAsync()
    {
        return await _httpClient.GetAsync(
            "caixas?select=*&order=aberto_em.desc"
        );
    }

    // =========================
    // COMANDAS
    // =========================

    public async Task<HttpResponseMessage> ListarComandasAsync(
        long caixaId)
    {
        return await _httpClient.GetAsync(
            $"comandas?caixa_id=eq.{caixaId}&select=*,itens_comanda(*)&order=criada_em.desc"
        );
    }

    public async Task<HttpResponseMessage> BuscarComandaAsync(
        long comandaId)
    {
        return await _httpClient.GetAsync(
            $"comandas?id=eq.{comandaId}&select=*,itens_comanda(*)&limit=1"
        );
    }


    public async Task<HttpResponseMessage> CriarComandaAsync(
        long caixaId)
    {
        return await CriarComandaAsync(caixaId, null);
    }

    public async Task<HttpResponseMessage> CriarComandaAsync(
        long caixaId,
        string? nomeCliente)
    {
        var dados = new
        {
            p_caixa_id = caixaId,
            p_nome_cliente = nomeCliente
        };

        return await _httpClient.PostAsJsonAsync(
            "rpc/criar_comanda",
            dados
        );
    }

    public async Task<HttpResponseMessage> CancelarComandaAsync(
        long comandaId,
        string motivo)
    {
        var dados = new
        {
            p_comanda_id = comandaId,
            p_motivo = motivo
        };

        return await _httpClient.PostAsJsonAsync(
            "rpc/cancelar_comanda",
            dados
        );
    }


    public async Task<HttpResponseMessage> AdicionarItemComandaAsync(
        long comandaId,
        AdicionarItemComandaDto item)
    {
        var dados = new
        {
            p_comanda_id = comandaId,
            p_produto_id = item.ProdutoId,
            p_quantidade = item.Quantidade
        };

        return await _httpClient.PostAsJsonAsync(
            "rpc/adicionar_item_comanda",
            dados
        );
    }

    public async Task<HttpResponseMessage> AtualizarQuantidadeItemComandaAsync(
        long itemId,
        AtualizarQuantidadeItemComandaDto item)
    {
        var dados = new
        {
            p_item_id = itemId,
            p_quantidade = item.Quantidade
        };

        return await _httpClient.PostAsJsonAsync(
            "rpc/atualizar_item_comanda",
            dados
        );
    }

    public async Task<HttpResponseMessage> RemoverItemComandaAsync(
        long itemId)
    {
        var dados = new
        {
            p_item_id = itemId
        };

        return await _httpClient.PostAsJsonAsync(
            "rpc/remover_item_comanda",
            dados
        );
    }

    public async Task<HttpResponseMessage> FinalizarComandaAsync(
        long comandaId,
        FinalizarComandaDto pagamento)
    {
        var dados = new
        {
            p_comanda_id = comandaId,
            p_forma_pagamento = pagamento.FormaPagamento,
            p_valor_recebido = pagamento.ValorRecebido
        };

        return await _httpClient.PostAsJsonAsync(
            "rpc/finalizar_comanda",
            dados
        );
    }

    // =========================
    // VENDAS / HISTÓRICO
    // =========================

    public async Task<HttpResponseMessage> ListarVendasAsync()
    {
        return await _httpClient.GetAsync(
            "vendas?select=*,itens_venda(*)&order=criada_em.desc"
        );
    }

    public async Task<HttpResponseMessage> ListarVendasCaixaAsync(
        long caixaId)
    {
        return await _httpClient.GetAsync(
            $"vendas?caixa_id=eq.{caixaId}&select=*,itens_venda(*)&order=criada_em.desc"
        );
    }
    public async Task<HttpResponseMessage> ListarVendasPeriodoAsync(
    DateTimeOffset inicio,
    DateTimeOffset fim)
    {
        var inicioFormatado = Uri.EscapeDataString(
            inicio.ToString("O")
        );

        var fimFormatado = Uri.EscapeDataString(
            fim.ToString("O")
        );

        return await _httpClient.GetAsync(
            $"vendas?status=eq.fechada" +
            $"&finalizada_em=gte.{inicioFormatado}" +
            $"&finalizada_em=lte.{fimFormatado}" +
            $"&select=*,itens_venda(*)" +
            $"&order=finalizada_em.desc"
        );
    }
    public async Task<HttpResponseMessage> DiagnosticarAcessoAsync()
{
    return await _httpClient.GetAsync(
        "rpc/diagnosticar_acesso"
    );
}
}

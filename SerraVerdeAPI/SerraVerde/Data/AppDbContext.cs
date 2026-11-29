
using Microsoft.EntityFrameworkCore;
using SerraVerde.Core.Entities;

namespace SerraVerde.API.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options)
        : base(options)
    {
    }

    public DbSet<Usuario> Usuarios => Set<Usuario>();

    public DbSet<Produto> Produtos => Set<Produto>();

    public DbSet<Venda> Vendas => Set<Venda>();

    public DbSet<ItemVenda> ItensVenda => Set<ItemVenda>();

    public DbSet<MovimentacaoEstoque> MovimentacoesEstoque
        => Set<MovimentacaoEstoque>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // USUARIOS
        modelBuilder.Entity<Usuario>(entity =>
        {
            entity.ToTable("usuarios");

            entity.HasKey(u => u.Id);

            entity.Property(u => u.Id)
                .HasColumnName("id");

            entity.Property(u => u.Nome)
                .HasColumnName("nome")
                .HasMaxLength(150)
                .IsRequired();

            entity.Property(u => u.Email)
                .HasColumnName("email")
                .HasMaxLength(180)
                .IsRequired();

            entity.HasIndex(u => u.Email)
                .IsUnique();

            entity.Property(u => u.SenhaHash)
                .HasColumnName("senha_hash")
                .IsRequired();

            entity.Property(u => u.Ativo)
                .HasColumnName("ativo");

            entity.Property(u => u.CriadoEm)
                .HasColumnName("criado_em")
                .HasColumnType("timestamp with time zone");
        });

        // PRODUTOS
        modelBuilder.Entity<Produto>(entity =>
        {
            entity.ToTable("produtos");

            entity.HasKey(p => p.Id);

            entity.Property(p => p.Id)
                .HasColumnName("id");

            entity.Property(p => p.Nome)
                .HasColumnName("nome")
                .HasMaxLength(150)
                .IsRequired();

            entity.Property(p => p.Categoria)
                .HasColumnName("categoria")
                .HasMaxLength(100)
                .IsRequired();

            entity.Property(p => p.Quantidade)
                .HasColumnName("quantidade");

            entity.Property(p => p.EstoqueMinimo)
                .HasColumnName("estoque_minimo");

            entity.Property(p => p.Custo)
                .HasColumnName("custo")
                .HasPrecision(10, 2);

            entity.Property(p => p.PrecoVenda)
                .HasColumnName("preco_venda")
                .HasPrecision(10, 2);

            entity.Property(p => p.Ativo)
                .HasColumnName("ativo");

            entity.Property(p => p.CriadoEm)
                .HasColumnName("criado_em")
                .HasColumnType("timestamp with time zone");
        });

        // VENDAS
        modelBuilder.Entity<Venda>(entity =>
        {
            entity.ToTable("vendas");

            entity.HasKey(v => v.Id);

            entity.Property(v => v.Id)
                .HasColumnName("id");

            entity.Property(v => v.Nome)
                .HasColumnName("nome")
                .HasMaxLength(150)
                .IsRequired();

            entity.Property(v => v.Total)
                .HasColumnName("total")
                .HasPrecision(10, 2);

            entity.Property(v => v.FormaPagamento)
                .HasColumnName("forma_pagamento")
                .HasMaxLength(30);

            entity.Property(v => v.ValorRecebido)
                .HasColumnName("valor_recebido")
                .HasPrecision(10, 2);

            entity.Property(v => v.Troco)
                .HasColumnName("troco")
                .HasPrecision(10, 2);

            entity.Property(v => v.Status)
                .HasColumnName("status")
                .HasMaxLength(20);

            entity.Property(v => v.MotivoCancelamento)
                .HasColumnName("motivo_cancelamento");

            entity.Property(v => v.CriadaEm)
                .HasColumnName("criada_em")
                .HasColumnType("timestamp with time zone");

            entity.Property(v => v.FinalizadaEm)
                .HasColumnName("finalizada_em")
                .HasColumnType("timestamp with time zone");

            entity.Property(v => v.CanceladaEm)
                .HasColumnName("cancelada_em")
                .HasColumnType("timestamp with time zone");
        });

        // ITENS DA VENDA
        modelBuilder.Entity<ItemVenda>(entity =>
        {
            entity.ToTable("itens_venda");

            entity.HasKey(i => i.Id);

            entity.Property(i => i.Id)
                .HasColumnName("id");

            entity.Property(i => i.VendaId)
                .HasColumnName("venda_id");

            entity.Property(i => i.ProdutoId)
                .HasColumnName("produto_id");

            entity.Property(i => i.NomeProduto)
                .HasColumnName("nome_produto")
                .HasMaxLength(150);

            entity.Property(i => i.Quantidade)
                .HasColumnName("quantidade");

            entity.Property(i => i.PrecoUnitario)
                .HasColumnName("preco_unitario")
                .HasPrecision(10, 2);

            entity.Property(i => i.Subtotal)
                .HasColumnName("subtotal")
                .HasPrecision(10, 2);

            entity.HasOne(i => i.Venda)
                .WithMany(v => v.Itens)
                .HasForeignKey(i => i.VendaId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(i => i.Produto)
                .WithMany(p => p.ItensVenda)
                .HasForeignKey(i => i.ProdutoId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // MOVIMENTACOES DE ESTOQUE
        modelBuilder.Entity<MovimentacaoEstoque>(entity =>
        {
            entity.ToTable("movimentacoes_estoque");

            entity.HasKey(m => m.Id);

            entity.Property(m => m.Id)
                .HasColumnName("id");

            entity.Property(m => m.ProdutoId)
                .HasColumnName("produto_id");

            entity.Property(m => m.Tipo)
                .HasColumnName("tipo")
                .HasMaxLength(30)
                .IsRequired();

            entity.Property(m => m.Quantidade)
                .HasColumnName("quantidade");

            entity.Property(m => m.Motivo)
                .HasColumnName("motivo")
                .HasMaxLength(250);

            entity.Property(m => m.VendaId)
                .HasColumnName("venda_id");

            entity.Property(m => m.CriadoEm)
                .HasColumnName("criado_em")
                .HasColumnType("timestamp with time zone");

            entity.HasOne(m => m.Produto)
                .WithMany(p => p.Movimentacoes)
                .HasForeignKey(m => m.ProdutoId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(m => m.Venda)
                .WithMany(v => v.Movimentacoes)
                .HasForeignKey(m => m.VendaId)
                .OnDelete(DeleteBehavior.Restrict);
        });
    }
}

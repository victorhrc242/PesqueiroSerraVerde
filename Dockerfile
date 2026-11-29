
# Etapa de compilação
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build

WORKDIR /src

# Copia os arquivos dos projetos
COPY SerraVerdeAPI/SerraVerde/SerraVerde.csproj SerraVerdeAPI/SerraVerde/
COPY SerraVerdeAPI/SerraVerd/SerraVerd.csproj SerraVerdeAPI/SerraVerd/

# Restaura dependências
RUN dotnet restore SerraVerdeAPI/SerraVerde/SerraVerde.csproj

# Copia o restante do código
COPY SerraVerdeAPI/ SerraVerdeAPI/

# Compila e publica
RUN dotnet publish SerraVerdeAPI/SerraVerde/SerraVerde.csproj \
    -c Release \
    -o /app/publish \
    --no-restore

# Etapa de execução
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final

WORKDIR /app

COPY --from=build /app/publish .

# Porta utilizada pelo Render
ENV ASPNETCORE_HTTP_PORTS=10000

EXPOSE 10000

ENTRYPOINT ["dotnet", "SerraVerde.dll"]

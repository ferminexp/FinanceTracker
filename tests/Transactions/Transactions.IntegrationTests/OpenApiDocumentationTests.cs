using FinanceTracker.Testing;
using Microsoft.AspNetCore.Mvc.Testing;

namespace Transactions.IntegrationTests;

public sealed class OpenApiDocumentationTests
{
    [Fact]
    public async Task GetOpenApiDocument_InDevelopmentEnvironment_ReturnsValidOpenApiJson()
    {
        using var baseFactory = new WebApplicationFactory<Program>();
        using var factory = baseFactory.WithEnvironment("Development");
        using var client = factory.CreateClient();

        await client.AssertOpenApiDocumentAsync();
    }

    [Fact]
    public async Task GetScalarUi_InDevelopmentEnvironment_ReturnsOk()
    {
        using var baseFactory = new WebApplicationFactory<Program>();
        using var factory = baseFactory.WithEnvironment("Development");
        using var client = factory.CreateClient();

        await client.AssertScalarUiAsync();
    }

    [Fact]
    public async Task GetOpenApiDocument_InProductionEnvironment_ReturnsNotFound()
    {
        using var baseFactory = new WebApplicationFactory<Program>();
        using var factory = baseFactory.WithEnvironment("Production");
        using var client = factory.CreateClient();

        await client.AssertNotFoundAsync("/openapi/v1.json");
    }

    [Fact]
    public async Task GetScalarUi_InProductionEnvironment_ReturnsNotFound()
    {
        using var baseFactory = new WebApplicationFactory<Program>();
        using var factory = baseFactory.WithEnvironment("Production");
        using var client = factory.CreateClient();

        await client.AssertNotFoundAsync("/scalar");
    }
}

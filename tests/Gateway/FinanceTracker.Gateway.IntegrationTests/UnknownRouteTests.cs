using FinanceTracker.Testing;
using Microsoft.AspNetCore.Mvc.Testing;

namespace FinanceTracker.Gateway.IntegrationTests;

public sealed class UnknownRouteTests : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly WebApplicationFactory<Program> _factory;

    public UnknownRouteTests(WebApplicationFactory<Program> factory) => _factory = factory;

    [Fact]
    public async Task GetUnknownRoute_ReturnsNotFound()
    {
        using var client = _factory.CreateClient();

        await client.AssertNotFoundAsync("/nonexistent");
    }
}

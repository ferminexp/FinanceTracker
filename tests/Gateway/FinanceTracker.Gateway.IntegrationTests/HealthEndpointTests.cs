using FinanceTracker.Testing;
using Microsoft.AspNetCore.Mvc.Testing;

namespace FinanceTracker.Gateway.IntegrationTests;

public sealed class HealthEndpointTests : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly WebApplicationFactory<Program> _factory;

    public HealthEndpointTests(WebApplicationFactory<Program> factory) => _factory = factory;

    [Fact]
    public async Task GetHealth_ReturnsOkWithHealthyStatus()
    {
        using var client = _factory.CreateClient();

        await client.AssertHealthyAsync();
    }
}

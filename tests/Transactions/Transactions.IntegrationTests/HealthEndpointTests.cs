using FinanceTracker.Testing;
using Microsoft.AspNetCore.Mvc.Testing;

namespace Transactions.IntegrationTests;

public sealed class HealthEndpointTests
{
    [Theory]
    [InlineData("Development")]
    [InlineData("Production")]
    public async Task GetHealth_ReturnsOkWithHealthyStatus(string environment)
    {
        using var baseFactory = new WebApplicationFactory<Program>();
        using var factory = baseFactory.WithEnvironment(environment);
        using var client = factory.CreateClient();

        await client.AssertHealthyAsync();
    }
}

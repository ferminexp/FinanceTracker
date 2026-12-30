using FinanceTracker.Testing;

namespace Transactions.IntegrationTests;

public sealed class LayerDependencyTests
{
    [Fact]
    public void ServiceLayers_RespectCleanArchitectureDependencyDirection()
    {
        LayerDependencyAssertions.AssertServiceLayersRespectCleanArchitecture("Transactions");
    }
}

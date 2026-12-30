using FinanceTracker.Testing;

namespace Budgets.IntegrationTests;

public sealed class LayerDependencyTests
{
    [Fact]
    public void ServiceLayers_RespectCleanArchitectureDependencyDirection()
    {
        LayerDependencyAssertions.AssertServiceLayersRespectCleanArchitecture("Budgets");
    }
}

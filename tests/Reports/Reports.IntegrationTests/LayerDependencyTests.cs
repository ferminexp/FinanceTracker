using FinanceTracker.Testing;

namespace Reports.IntegrationTests;

public sealed class LayerDependencyTests
{
    [Fact]
    public void ServiceLayers_RespectCleanArchitectureDependencyDirection()
    {
        LayerDependencyAssertions.AssertServiceLayersRespectCleanArchitecture("Reports");
    }
}

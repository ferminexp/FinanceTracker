using FinanceTracker.Testing;

namespace Groups.IntegrationTests;

public sealed class LayerDependencyTests
{
    [Fact]
    public void ServiceLayers_RespectCleanArchitectureDependencyDirection()
    {
        LayerDependencyAssertions.AssertServiceLayersRespectCleanArchitecture("Groups");
    }
}

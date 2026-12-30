using FinanceTracker.Testing;

namespace Identity.IntegrationTests;

public sealed class LayerDependencyTests
{
    [Fact]
    public void ServiceLayers_RespectCleanArchitectureDependencyDirection()
    {
        LayerDependencyAssertions.AssertServiceLayersRespectCleanArchitecture("Identity");
    }
}
